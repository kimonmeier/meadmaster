import { error, redirect, fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { recipe, recipeIngredient, recipeSteps, batches } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const recipeId = parseInt(params.id, 10);
	if (isNaN(recipeId)) {
		throw error(400, 'Ungültige Rezept-ID');
	}

	const [foundRecipe] = await db.select().from(recipe).where(eq(recipe.id, recipeId)).limit(1);

	if (!foundRecipe) {
		throw error(404, 'Rezept nicht gefunden');
	}

	const ingredients = await db
		.select()
		.from(recipeIngredient)
		.where(eq(recipeIngredient.recipeId, recipeId));

	return {
		recipe: foundRecipe,
		ingredients
	};
};

export const actions: Actions = {
	delete: async ({ params }) => {
		const recipeId = parseInt(params.id, 10);
		if (isNaN(recipeId)) {
			return fail(400, { error: 'Ungültige Rezept-ID' });
		}

		// Überprüfen, ob das Rezept von einem Ansatz verwendet wird
		const existingBatches = await db
			.select()
			.from(batches)
			.where(eq(batches.recipeId, recipeId))
			.limit(1);
		if (existingBatches.length > 0) {
			return fail(400, {
				error:
					'Rezept kann nicht gelöscht werden, da es bereits in einem Ansatz verwendet wird. Bitte lösche zuerst den Ansatz.'
			});
		}

		try {
			await db.delete(recipeIngredient).where(eq(recipeIngredient.recipeId, recipeId));
			await db.delete(recipeSteps).where(eq(recipeSteps.recipeId, recipeId));
			await db.delete(recipe).where(eq(recipe.id, recipeId));
		} catch (e) {
			return fail(500, { error: 'Fehler beim Löschen des Rezepts.' });
		}

		throw redirect(303, '/recipes');
	}
};
