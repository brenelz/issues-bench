import { cookies } from 'next/headers';

export const slowApi = async () => (await cookies()).get('slow-api')?.value === '1';
