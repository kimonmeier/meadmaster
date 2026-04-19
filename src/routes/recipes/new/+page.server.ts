import { error, redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { recipe, recipeIngredient } from '$lib/server/db/schema';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const name = data.get('name') as string;
		const description = data.get('description') as string;
		const instructions = data.get('instructions') as string;

		if (!name || !instructions) {
			return error(400, 'Name und Anweisungen sind erforderlich');
		}

		// Zutaten & Mengen
		const ingredients = data.getAll('ingredient[]') as string[];
		const quantities = data.getAll('quantity[]') as string[];
		const units = data.getAll('unit[]') as string[];

		try {
			// Insert Recipe
			const [newRecipe] = await db
				.insert(recipe)
				.values({
					name,
					description: description || null,
					instructions
				})
				.returning();

			// Insert Ingredients
			const ingredientsToInsert = ingredients
				.map((ing, i) => {
					const qtyValue = parseFloat(quantities[i]);
					return {
						recipeId: newRecipe.id,
						ingredient: ing,
						quantity: isNaN(qtyValue) ? 0 : qtyValue,
						unit: units[i] || ''
					};
				})
				.filter((i) => i.ingredient.trim() !== '');

			if (ingredientsToInsert.length > 0) {
				await db.insert(recipeIngredient).values(ingredientsToInsert);
			}
		} catch (e) {
			console.error(e);
			return error(500, 'Fehler beim Erstellen des Rezepts');
		}

		throw redirect(303, '/recipes');
	}
};
