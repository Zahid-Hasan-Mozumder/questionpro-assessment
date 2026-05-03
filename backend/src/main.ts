import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global Prefix
  app.setGlobalPrefix('api');

  // Validation Pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Cookie Parser
  app.use(cookieParser());

  // Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('QuestionPro Assessment API')
    .setDescription('The API documentation for the QuestionPro Assessment')
    .setVersion('1.0')
    .addTag('Auth')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // CORS
  const allowedOrigins = [
    process.env.ADMIN_CLIENT_URL,
    process.env.USER_CLIENT_URL,
  ].filter(Boolean);

  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl)
      if (!origin) {
        return callback(null, true);
      }

      const isAllowed = allowedOrigins.some((allowedOrigin) => {
        // Simple check: does the allowed origin contain the incoming origin or vice versa
        // This handles trailing slashes and localhost vs 127.0.0.1 more gracefully
        return allowedOrigin && (allowedOrigin.includes(origin) || origin.includes(allowedOrigin));
      });

      if (isAllowed) {
        callback(null, true);
      } else {
        console.warn(`CORS blocked for origin: ${origin}`);
        callback(new Error(`CORS not allowed from origin: ${origin}`), false);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Origin',
      'X-Requested-With',
      'Content-Type',
      'Accept',
      'Authorization',
      'X-CSRF-Token',
    ],
    exposedHeaders: ['Authorization', 'Set-Cookie'],
  });

  await app.listen(process.env.PORT ?? 5000);
  console.log(`Application is running on: http://localhost:${process.env.PORT}`);
  console.log(`Swagger docs available at: http://localhost:${process.env.PORT}/api/docs`);
}
bootstrap();
