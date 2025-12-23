import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { attachPolicyToUser, detachPolicyFromUser } from '@/lib/aws';

/**
 * GET /api/grants - List all active grants
 */
export async function GET() {
    try {
        const db = await getDatabase();
        const grants = await db.collection('grants')
            .find({ status: 'active' })
            .sort({ grantedAt: -1 })
            .toArray();

        return NextResponse.json({ success: true, grants });
    } catch (error) {
        console.error('Error fetching grants:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

/**
 * POST /api/grants - Create a new grant
 */
export async function POST(request) {
    try {
        const body = await request.json();
        const { username, policyArn, policyName, durationHours } = body;

        // Validate input
        if (!username || !policyArn || !policyName || !durationHours) {
            return NextResponse.json(
                { success: false, error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Attach policy to user
        const attachResult = await attachPolicyToUser(username, policyArn);

        // Calculate expiration time
        const grantedAt = new Date();
        const expiresAt = new Date(grantedAt.getTime() + durationHours * 60 * 60 * 1000);

        // Store grant in database
        const db = await getDatabase();
        const grant = {
            username,
            policyArn,
            policyName,
            durationHours,
            grantedAt,
            expiresAt,
            status: 'active',
            alreadyAttached: attachResult.alreadyAttached || false
        };

        const result = await db.collection('grants').insertOne(grant);
        grant._id = result.insertedId;

        console.log(`Grant created: ${username} - ${policyName} - expires at ${expiresAt}`);

        return NextResponse.json({
            success: true,
            grant,
            message: attachResult.alreadyAttached
                ? 'Policy was already attached. Grant created for tracking.'
                : 'Policy attached successfully'
        });
    } catch (error) {
        console.error('Error creating grant:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/grants - Manually revoke a grant
 */
export async function DELETE(request) {
    try {
        const { searchParams } = new URL(request.url);
        const grantId = searchParams.get('id');

        if (!grantId) {
            return NextResponse.json(
                { success: false, error: 'Grant ID is required' },
                { status: 400 }
            );
        }

        const db = await getDatabase();
        const { ObjectId } = require('mongodb');

        // Find the grant
        const grant = await db.collection('grants').findOne({
            _id: new ObjectId(grantId),
            status: 'active'
        });

        if (!grant) {
            return NextResponse.json(
                { success: false, error: 'Grant not found or already revoked' },
                { status: 404 }
            );
        }

        // Detach policy from user
        await detachPolicyFromUser(grant.username, grant.policyArn);

        // Update grant status
        await db.collection('grants').updateOne(
            { _id: new ObjectId(grantId) },
            {
                $set: {
                    status: 'revoked',
                    revokedAt: new Date()
                }
            }
        );

        console.log(`Grant revoked: ${grant.username} - ${grant.policyName}`);

        return NextResponse.json({
            success: true,
            message: 'Grant revoked successfully'
        });
    } catch (error) {
        console.error('Error revoking grant:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
