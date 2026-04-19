import { db } from '$lib/server/db';
import { recipe } from '$lib/server/db/schema';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const allRecipes = await db.select().from(recipe);
	return { recipes: allRecipes };
};
