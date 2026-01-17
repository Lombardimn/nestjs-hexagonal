import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function generateSwaggerDocs(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('SmartPOS Backend')
    .setDescription('Hexagonal + DDD + CQRS Backend API documentation')
    .setVersion('1.0')
    .setContact(
      'Lombardi Matias',
      'https://github.com/Lombardimn',
      'lombardidev.contact@gmail.com',
    )
    .setLicense('AGPLv3', 'https://www.gnu.org/licenses/agpl-3.0.html')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Ingresa tu token JWT obtenido del login',
      },
      'JWT-auth', // Nombre de la configuración (se usa en @ApiBearerAuth())
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });
}
