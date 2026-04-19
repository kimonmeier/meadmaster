import { db } from '$lib/server/db';
import { vessels } from '$lib/server/db/schema';
import { desc, eq } from 'drizzle-orm';
import { fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async () => {
	const allVessels = await db.select().from(vessels).orderBy(desc(vessels.id));
	return { vessels: allVessels };
};

export const actions = {
	add: async ({ request }) => {
		const data = await request.formData();
		const name = data.get('name')?.toString();
		const volumeStr = data.get('volume')?.toString();
		const material = data.get('material')?.toString();
		const notes = data.get('notes')?.toString();

		if (!name || !volumeStr || !material) {
			return fail(400, { missing: true });
		}

		await db.insert(vessels).values({
			name,
			volume: parseFloat(volumeStr),
			material,
			notes
		});

		return { success: true };
	},
	delete: async ({ request }) => {
		const data = await request.formData();
		const id = data.get('id')?.toString();
		if (!id) return fail(400, { missingId: true });

		await db.delete(vessels).where(eq(vessels.id, parseInt(id)));
		return { success: true };
	}
} satisfies Actions;
