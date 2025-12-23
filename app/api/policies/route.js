import { NextResponse } from 'next/server';
import { listIAMPolicies } from '@/lib/aws';

export async function GET() {
    try {
        const policies = await listIAMPolicies();
        return NextResponse.json({ success: true, policies });
    } catch (error) {
        console.error('Error in /api/policies:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
