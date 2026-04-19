import { redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { bottles } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const barcode = url.searchParams.get('barcode');

	if (!barcode) {
		throw redirect(303, '/bottles/scan');
	}

	const [bottle] = await db.select().from(bottles).where(eq(bottles.barcode, barcode)).limit(1);

	if (bottle) {
		// Flasche gefunden, zur Detailansicht
		throw redirect(303, `/bottles/${bottle.id}`);
	} else {
		// Flasche nicht gefunden, zur Anlage wechseln
		throw redirect(303, '/bottles/new?barcode=' + encodeURIComponent(barcode));
	}
};
