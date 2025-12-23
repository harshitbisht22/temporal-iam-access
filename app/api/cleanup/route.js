import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { detachPolicyFromUser } from '@/lib/aws';

/**
 * POST /api/cleanup - Manually trigger cleanup of expired grants
 * This endpoint detaches policies for grants that have expired but haven't been cleaned up yet
 * MongoDB TTL will delete the documents, but we need to detach the policies from IAM
 */
export async function POST() {
    try {
        const db = await getDatabase();
        const now = new Date();

        // Find all active grants that have expired
        const expiredGrants = await db.collection('grants')
            .find({
                status: 'active',
                expiresAt: { $lte: now }
            })
            .toArray();

        console.log(`Found ${expiredGrants.length} expired grants to clean up`);

        const results = [];

        for (const grant of expiredGrants) {
            try {
                // Detach policy from user
                await detachPolicyFromUser(grant.username, grant.policyArn);

                // Update grant status
                await db.collection('grants').updateOne(
                    { _id: grant._id },
                    {
                        $set: {
                            status: 'expired',
                            expiredAt: now
                        }
                    }
                );

                results.push({
                    grantId: grant._id,
                    username: grant.username,
                    policyName: grant.policyName,
                    success: true
                });

                console.log(`Cleaned up expired grant: ${grant.username} - ${grant.policyName}`);
            } catch (error) {
                console.error(`Error cleaning up grant ${grant._id}:`, error);
                results.push({
                    grantId: grant._id,
                    username: grant.username,
                    policyName: grant.policyName,
                    success: false,
                    error: error.message
                });
            }
        }

        return NextResponse.json({
            success: true,
            cleanedUp: results.filter(r => r.success).length,
            failed: results.filter(r => !r.success).length,
            results
        });
    } catch (error) {
        console.error('Error in cleanup:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
