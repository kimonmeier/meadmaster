import { db } from '$lib/server/db';
import { batches, recipe, vessels } from '$lib/server/db/schema';
import { error, redirect } from '@sveltejs/kit';
import { BatchState } from '$lib/shared/enums/BatchState';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const allRecipes = await db.select({ id: recipe.id, name: recipe.name }).from(recipe);
	const allVessels = await db.select().from(vessels);
	return { recipes: allRecipes, vessels: allVessels };
};

export const actions: Actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const name = data.get('name') as string;
		const description = data.get('description') as string;
		const recipeId = parseInt(data.get('recipeId') as string, 10);
		const startDateObj = data.get('startDate') as string;
		const stateStr = data.get('state') as string;
		const vesselIdStr = data.get('vesselId') as string;
		const vesselId = vesselIdStr ? parseInt(vesselIdStr, 10) : null;

		if (!name || isNaN(recipeId) || !startDateObj) {
			return error(400, 'Bitte alle erforderlichen Felder ausfüllen.');
		}

		const startDate = new Date(startDateObj).getTime();
		const state = parseInt(stateStr, 10) as BatchState;

		let newBatch;
		try {
			const [inserted] = await db
				.insert(batches)
				.values({
					name,
					description,
					recipeId,
					vesselId,
					startDate,
					state
				})
				.returning();
			newBatch = inserted;
		} catch (e) {
			console.error(e);
			return error(500, 'Fehler beim Erstellen des Ansatzes');
		}

		throw redirect(303, `/batches/${newBatch.id}`);
	}
};
