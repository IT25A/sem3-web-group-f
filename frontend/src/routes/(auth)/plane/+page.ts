import type { PageLoad } from './$types';
import { api, type Plane, type PlaneType } from '#lib/api.ts';

export const load: PageLoad = async ({ fetch }) => {
	const [planes, types] = await Promise.all([
		api<Plane[]>('/planes', undefined, fetch),
		api<PlaneType[]>('/planeType', undefined, fetch)
	]);

	return { planes, types };
};
