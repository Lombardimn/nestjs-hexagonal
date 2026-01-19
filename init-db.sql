-- ===================================
-- Script de inicialización de PostgreSQL
-- NestJS Hexagonal Architecture
-- ===================================

-- Configurar timezone
SET timezone = 'America/Argentina/Buenos_Aires';

-- ===================================
-- 1. CREAR EXTENSIONES
-- ===================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";      -- Para generar UUIDs v4
CREATE EXTENSION IF NOT EXISTS "pg_trgm";        -- Para búsqueda fuzzy/full-text
CREATE EXTENSION IF NOT EXISTS "citext";         -- Para texto case-insensitive (emails, usernames)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";       -- Para funciones de encriptación

-- ===================================
-- 2. CONFIGURAR PERMISOS
-- ===================================
-- Nota: El usuario ya fue creado por POSTGRES_USER en docker-compose
-- Solo configuramos permisos adicionales

-- Otorgar permisos en el schema public
GRANT ALL ON SCHEMA public TO CURRENT_USER;

-- Otorgar permisos en todos los objetos existentes
GRANT ALL ON ALL TABLES IN SCHEMA public TO CURRENT_USER;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO CURRENT_USER;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO CURRENT_USER;

-- ===================================
-- 3. PERMISOS PARA OBJETOS FUTUROS
-- ===================================
-- Esto asegura que cualquier tabla/secuencia/función creada en el futuro
-- automáticamente tenga permisos para el usuario de la aplicación

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO CURRENT_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO CURRENT_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO CURRENT_USER;

-- También para el usuario actual (útil para migraciones manuales)
-- Usa CURRENT_USER en lugar de hardcodear 'postgres' para que funcione con cualquier usuario
ALTER DEFAULT PRIVILEGES FOR USER CURRENT_USER IN SCHEMA public GRANT ALL ON TABLES TO CURRENT_USER;
ALTER DEFAULT PRIVILEGES FOR USER CURRENT_USER IN SCHEMA public GRANT ALL ON SEQUENCES TO CURRENT_USER;
ALTER DEFAULT PRIVILEGES FOR USER CURRENT_USER IN SCHEMA public GRANT ALL ON FUNCTIONS TO CURRENT_USER;

-- ===================================
-- 4. CREAR FUNCIÓN PARA TIMESTAMPS AUTOMÁTICOS
-- ===================================
-- Útil para auditoría:  actualiza automáticamente el campo 'updated_at'

CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION trigger_set_timestamp() IS 
'Trigger function para actualizar automáticamente el campo updated_at';

-- ===================================
-- 5. CREAR FUNCIÓN PARA SOFT DELETE
-- ===================================

CREATE OR REPLACE FUNCTION trigger_soft_delete()
RETURNS TRIGGER AS $$
BEGIN
    NEW.deleted_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION trigger_soft_delete() IS 
'Trigger function para manejar soft deletes (borrado lógico)';

-- ===================================
-- 6. TABLA DE AUDITORÍA
-- ===================================
-- Tabla para registrar cambios importantes

CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name VARCHAR(255) NOT NULL,
    operation VARCHAR(50) NOT NULL,  -- INSERT, UPDATE, DELETE
    old_data JSONB,
    new_data JSONB,
    changed_by VARCHAR(255),
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address INET,
    user_agent TEXT
);

-- Índices para mejorar búsquedas en auditoría
CREATE INDEX IF NOT EXISTS idx_audit_log_table_name ON audit_log(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_log_changed_at ON audit_log(changed_at);
CREATE INDEX IF NOT EXISTS idx_audit_log_changed_by ON audit_log(changed_by);
CREATE INDEX IF NOT EXISTS idx_audit_log_operation ON audit_log(operation);

-- Índice GIN para búsquedas en JSONB
CREATE INDEX IF NOT EXISTS idx_audit_log_new_data ON audit_log USING GIN(new_data);
CREATE INDEX IF NOT EXISTS idx_audit_log_old_data ON audit_log USING GIN(old_data);

COMMENT ON TABLE audit_log IS 
'Tabla de auditoría para registrar cambios importantes en el sistema';

-- ===================================
-- 7. FUNCIÓN GENÉRICA DE AUDITORÍA
-- ===================================

CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_log (table_name, operation, new_data)
        VALUES (TG_TABLE_NAME, TG_OP, row_to_json(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_log (table_name, operation, old_data, new_data)
        VALUES (TG_TABLE_NAME, TG_OP, row_to_json(OLD), row_to_json(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit_log (table_name, operation, old_data)
        VALUES (TG_TABLE_NAME, TG_OP, row_to_json(OLD));
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION audit_trigger_function() IS 
'Función genérica para auditar cambios en tablas.  
Uso: CREATE TRIGGER audit_trigger AFTER INSERT OR UPDATE OR DELETE ON tu_tabla
     FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();';

-- ===================================
-- 8. FUNCIÓN PARA BÚSQUEDA FUZZY
-- ===================================
-- Usa la extensión pg_trgm para búsquedas aproximadas

CREATE OR REPLACE FUNCTION similarity_search(
    search_text TEXT,
    target_text TEXT,
    threshold REAL DEFAULT 0.3
)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN similarity(search_text, target_text) > threshold;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

COMMENT ON FUNCTION similarity_search IS 
'Función para búsqueda fuzzy/aproximada usando pg_trgm. 
Retorna TRUE si la similitud supera el threshold (0-1).
Ejemplo: SELECT * FROM users WHERE similarity_search(''john'', username);';

-- ===================================
-- 9. VISTA PARA AUDITORÍA RECIENTE
-- ===================================

CREATE OR REPLACE VIEW recent_audit_logs AS
SELECT 
    id,
    table_name,
    operation,
    changed_by,
    changed_at,
    new_data->>'id' as record_id,
    EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - changed_at)) as seconds_ago
FROM audit_log
WHERE changed_at > CURRENT_TIMESTAMP - INTERVAL '7 days'
ORDER BY changed_at DESC;

COMMENT ON VIEW recent_audit_logs IS 
'Vista de auditoría de los últimos 7 días con información resumida';

-- ===================================
-- 10. VERIFICACIÓN Y RESUMEN
-- ===================================

DO $$
DECLARE
    extension_count INTEGER;
    db_size TEXT;
BEGIN
    -- Contar extensiones instaladas
    SELECT COUNT(*) INTO extension_count 
    FROM pg_extension 
    WHERE extname IN ('uuid-ossp', 'pg_trgm', 'citext', 'pgcrypto');

    -- Obtener tamaño de la base de datos
    SELECT pg_size_pretty(pg_database_size(current_database())) INTO db_size;

    -- Mostrar resumen
    RAISE NOTICE '';
    RAISE NOTICE '╔════════════════════════════════════════════════════════════╗';
    RAISE NOTICE '║  ✅  INICIALIZACIÓN COMPLETADA EXITOSAMENTE               ║';
    RAISE NOTICE '╚════════════════════════════════════════════════════════════╝';
    RAISE NOTICE '';
    RAISE NOTICE '📦 Extensiones instaladas:  % de 4', extension_count;
    RAISE NOTICE '   • uuid-ossp:    Generación de UUIDs';
    RAISE NOTICE '   • pg_trgm:     Búsqueda fuzzy';
    RAISE NOTICE '   • citext:      Texto case-insensitive';
    RAISE NOTICE '   • pgcrypto:    Funciones de encriptación';
    RAISE NOTICE '';
    RAISE NOTICE '👤 Usuario actual: %', current_user;
    RAISE NOTICE '🗄️  Base de datos: %', current_database();
    RAISE NOTICE '💾 Tamaño:  %', db_size;
    RAISE NOTICE '🕐 Timezone: %', current_setting('timezone');
    RAISE NOTICE '';
    RAISE NOTICE '📊 Objetos creados: ';
    RAISE NOTICE '   • Tabla:   audit_log';
    RAISE NOTICE '   • Vista:  recent_audit_logs';
    RAISE NOTICE '';
    RAISE NOTICE '🔧 Funciones auxiliares:';
    RAISE NOTICE '   • trigger_set_timestamp()';
    RAISE NOTICE '   • trigger_soft_delete()';
    RAISE NOTICE '   • audit_trigger_function()';
    RAISE NOTICE '   • similarity_search()';
    RAISE NOTICE '';
    RAISE NOTICE '🚀 Sistema listo para usar';
    RAISE NOTICE '';
END $$;
