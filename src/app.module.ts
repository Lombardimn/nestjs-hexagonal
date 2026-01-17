import { ConfigLoaderModule } from '@config/config.module';
import { Module } from '@nestjs/common';

@Module({
  imports: [ConfigLoaderModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
