const BASE_URL = '/api';

export function getApiUrl(endpoint: string): string {
	return `${BASE_URL}${endpoint}`;
}

export interface User {
	id: number;
	username: string;
	email: string;
}

export interface Plane extends PlaneType {
	registration: string;
}

export interface PlaneType {
	icaoName: string;
	manufacturer: string;
}

export interface GuestbookEntry {
	id: number;
	content: string;
	userId: number;
	date: Date;
	planeRegistration: string;
	flightNumber?: string;
}

type PlaneBookResponseObject = User | Plane | PlaneType | GuestbookEntry;

export class ApiError extends Error {
	constructor(
		message: string,
		public status: number,
		public json: object,
		public response: Response
	) {
		super(message);
	}

	apiErrorMessage(): string {
		if ('error' in this.json) return this.json.error as string;
		else return `API request failed with status ${this.status}`;
	}
}

/**
 * Fetches data from the API and returns a promise that resolves to the specified type.
 * @param endpoint The API endpoint to fetch data from, relative to the base URL.
 * @param options Optional fetch options, such as method, headers, and body.
 * @param fetchMethod Optional fetch method to use, defaults to the global fetch function.
 * @returns A promise that resolves to the specified type T.
 * @throws ApiError if the response status is not OK (200-299).
 */
export function api<T extends PlaneBookResponseObject | PlaneBookResponseObject[]>(
	endpoint: string,
	options?: RequestInit,
	fetchMethod: typeof fetch = fetch
): Promise<T> {
	const url = getApiUrl(endpoint);
	return fetchMethod(url, {
		headers: {
			'Content-Type': 'application/json'
		},
		...options
	}).then(async (response) => {
		let payload: unknown;
		try {
			payload = await response.json();
		} catch {
			payload = {};
		}

		if (!response.ok) {
			const json = payload !== null && typeof payload === 'object' ? payload : {};
			throw new ApiError(
				`API request failed with status ${response.status}`,
				response.status,
				json,
				response
			);
		}

		return payload as T;
	});
}
