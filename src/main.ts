import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AllExceptionsFilter } from './core/filters/http-exception.filter';
import { EnvConfig } from './core/config/env.config';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const envConfig = app.get(EnvConfig);

  app.use(helmet());
  app.use(cookieParser());

  app.enableCors({
    origin: envConfig.appConfig.frontendUrl,
    credentials: true,
  });

  // Enforce global request validation DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Register global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Configure Swagger document builder
  const config = new DocumentBuilder()
    .setTitle('Krumos Project Management API')
    .setDescription('Standardized API document for project management backend')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);

  if (!envConfig.appConfig.isProduction) {
    SwaggerModule.setup('api', app, document);
  }

  await app.listen(envConfig.appConfig.port, '0.0.0.0');
}
bootstrap();
