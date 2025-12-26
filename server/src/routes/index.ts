import { Router } from 'express';
import { weatherRoutes } from './weather.routes.js';
import { calendarRoutes } from './calendar.routes.js';
import { todoRoutes } from './todo.routes.js';
import { groceryRoutes } from './grocery.routes.js';
import { recipeRoutes } from './recipe.routes.js';
import { mealPlanRoutes } from './meal-plan.routes.js';
import { smartHomeRoutes } from './smart-home.routes.js';
import { userRoutes } from './user.routes.js';
import { settingsRoutes } from './settings.routes.js';
import { healthRoutes } from './health.routes.js';

const router = Router();

// Health check
router.use('/health', healthRoutes);

// API routes
router.use('/weather', weatherRoutes);
router.use('/calendar', calendarRoutes);
router.use('/todos', todoRoutes);
router.use('/grocery', groceryRoutes);
router.use('/recipes', recipeRoutes);
router.use('/meal-plan', mealPlanRoutes);
router.use('/smart-home', smartHomeRoutes);
router.use('/users', userRoutes);
router.use('/settings', settingsRoutes);

export { router as routes };
