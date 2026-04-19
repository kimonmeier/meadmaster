import { db } from '$lib/server/db';
import { batches, recipe, vessels } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const allBatches = await db
		.select({
			id: batches.id,
			name: batches.name,
			state: batches.state,
			startDate: batches.startDate,
			recipeName: recipe.name,
			vesselName: vessels.name
		})
		.from(batches)
		.leftJoin(recipe, eq(batches.recipeId, recipe.id))
		.leftJoin(vessels, eq(batches.vesselId, vessels.id));

	return { batches: allBatches };
};
