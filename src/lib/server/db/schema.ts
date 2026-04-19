import { BatchState } from '$lib/shared/enums/BatchState';
import type { BottleMovement } from '$lib/shared/enums/BottleMovement';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export * from './auth.schema';

export const recipe = sqliteTable('recipes', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	description: text('description'),
	instructions: text('instructions').notNull()
});

export const recipeIngredient = sqliteTable('recipe_ingredients', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	recipeId: integer('recipe_id')
		.notNull()
		.references(() => recipe.id),
	ingredient: text('ingredient').notNull(),
	quantity: text('quantity')
});

export const recipeSteps = sqliteTable('recipe_steps', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	recipeId: integer('recipe_id')
		.notNull()
		.references(() => recipe.id),
	stepNumber: integer('step_number').notNull(),
	instruction: text('instruction').notNull()
});

export const person = sqliteTable('persons', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	email: text('email').notNull().unique()
});

export const personAddress = sqliteTable('person_addresses', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	personId: integer('person_id')
		.notNull()
		.references(() => person.id),
	street: text('street').notNull(),
	city: text('city').notNull(),
	zipCode: integer('zip_code').notNull(),
	active: integer('active').notNull().default(1).$type<boolean>()
});

export const batches = sqliteTable('batches', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	description: text('description'),
	recipeId: integer('recipe_id')
		.notNull()
		.references(() => recipe.id),
	startDate: integer('start_date').notNull(),
	state: integer().notNull().default(BatchState.PLANNED).$type<BatchState>().notNull(),
	endDate: integer('end_date')
});

export const batchSteps = sqliteTable('batch_steps', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	batchId: integer('batch_id')
		.notNull()
		.references(() => batches.id),
	recipeStepId: integer('recipe_step_id')
		.notNull()
		.references(() => recipeSteps.id),
	completed: integer('completed').notNull().default(0).$type<boolean>()
});

export const batchNotes = sqliteTable('batch_notes', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	batchId: integer('batch_id')
		.notNull()
		.references(() => batches.id),
	note: text('note').notNull(),
	date: integer('date').notNull()
});

export const bottles = sqliteTable('bottles', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	barcode: text('barcode').notNull().unique(),
	volume: integer('volume').notNull(),
	description: text('description')
});

export const bottleMovements = sqliteTable('bottle_movements', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	bottleId: integer('bottle_id')
		.notNull()
		.references(() => bottles.id),
	date: integer('date').notNull(),
	movement: integer('movement').notNull().$type<BottleMovement>(),
	person: integer('person').references(() => person.id),
	batchId: integer('batch_id').references(() => batches.id),
	note: text('note')
});
