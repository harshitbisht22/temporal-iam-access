import { NextResponse } from 'next/server';
import { listIAMUsers } from '@/lib/aws';

export async function GET() {
    try {
        const users = await listIAMUsers();
        return NextResponse.json({ success: true, users });
    } catch (error) {
        console.error('Error in /api/users:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
