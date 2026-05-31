import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import express from 'express';
import serverless from 'serverless-http';
import { AuthService } from './auth/auth.service';
import { UsersService } from './users/services/users.service';
import { AppController } from './app.controller';

let server: any;
let nestApp: any;

async function bootstrap() {
  const expressApp = express();
  expressApp.use(express.json({ limit: '10mb' }));
  expressApp.use(express.urlencoded({ limit: '10mb', extended: true }));

  const nestApp = await NestFactory.create(AppModule, new ExpressAdapter(expressApp));

  nestApp.enableCors({
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Amz-Date', 'X-Api-Key'],
  });

  await nestApp.init();

  // Manual DI injection for Lambda bundling compatibility
  const authService = nestApp.get(AuthService) as any;
  const usersService = nestApp.get(UsersService) as any;
  const appController = nestApp.get(AppController) as any;

  if (appController && !appController.authService) {
    appController.authService = authService;
  }

  if (authService && !authService.usersService) {
    authService.usersService = usersService;
  }

  expressApp.use((err: any, req: any, res: any, next: any) => {
    res.status(err?.status || 500).json({
      statusCode: err?.status || 500,
      message: err?.message || 'Internal server error',
    });
  });

  return serverless(expressApp);
}

export const handler = async (event: any, context: any) => {
  if (!server) {
    server = await bootstrap();
  }
  return server(event, context);
};
