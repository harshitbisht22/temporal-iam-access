import {
    IAMClient,
    ListUsersCommand,
    ListPoliciesCommand,
    AttachUserPolicyCommand,
    DetachUserPolicyCommand,
    ListAttachedUserPoliciesCommand
} from '@aws-sdk/client-iam';

const iamClient = new IAMClient({
    region: process.env.AWS_REGION || 'us-east-1'
});

/**
 * List all IAM users
 */
export async function listIAMUsers() {
    try {
        const command = new ListUsersCommand({});
        const response = await iamClient.send(command);

        return response.Users.map(user => ({
            username: user.UserName,
            arn: user.Arn,
            userId: user.UserId,
            createDate: user.CreateDate
        }));
    } catch (error) {
        console.error('Error listing IAM users:', error);
        throw new Error('Failed to list IAM users: ' + error.message);
    }
}

/**
 * List available IAM policies (AWS managed and customer managed)
 */
export async function listIAMPolicies() {
    try {
        const policies = [];

        // Get AWS managed policies (commonly used ones)
        const awsManagedCommand = new ListPoliciesCommand({
            Scope: 'AWS',
            MaxItems: 100
        });
        const awsManagedResponse = await iamClient.send(awsManagedCommand);

        // Get customer managed policies
        const customerManagedCommand = new ListPoliciesCommand({
            Scope: 'Local',
            MaxItems: 100
        });
        const customerManagedResponse = await iamClient.send(customerManagedCommand);

        const allPolicies = [
            ...(awsManagedResponse.Policies || []),
            ...(customerManagedResponse.Policies || [])
        ];

        return allPolicies.map(policy => ({
            policyName: policy.PolicyName,
            policyArn: policy.Arn,
            description: policy.Description || '',
            isAWSManaged: policy.Arn.includes(':aws:policy/')
        }));
    } catch (error) {
        console.error('Error listing IAM policies:', error);
        throw new Error('Failed to list IAM policies: ' + error.message);
    }
}

/**
 * Check if a policy is already attached to a user
 */
export async function isPolicyAttached(username, policyArn) {
    try {
        const command = new ListAttachedUserPoliciesCommand({
            UserName: username
        });
        const response = await iamClient.send(command);

        return response.AttachedPolicies.some(policy => policy.PolicyArn === policyArn);
    } catch (error) {
        console.error('Error checking policy attachment:', error);
        return false;
    }
}

/**
 * Attach a policy to a user
 */
export async function attachPolicyToUser(username, policyArn) {
    try {
        // Check if already attached
        const alreadyAttached = await isPolicyAttached(username, policyArn);
        if (alreadyAttached) {
            console.log(`Policy ${policyArn} is already attached to ${username}`);
            return { success: true, alreadyAttached: true };
        }

        const command = new AttachUserPolicyCommand({
            UserName: username,
            PolicyArn: policyArn
        });

        await iamClient.send(command);
        console.log(`Successfully attached policy ${policyArn} to user ${username}`);

        return { success: true, alreadyAttached: false };
    } catch (error) {
        console.error('Error attaching policy:', error);
        throw new Error('Failed to attach policy: ' + error.message);
    }
}

/**
 * Detach a policy from a user
 */
export async function detachPolicyFromUser(username, policyArn) {
    try {
        const command = new DetachUserPolicyCommand({
            UserName: username,
            PolicyArn: policyArn
        });

        await iamClient.send(command);
        console.log(`Successfully detached policy ${policyArn} from user ${username}`);

        return { success: true };
    } catch (error) {
        console.error('Error detaching policy:', error);
        throw new Error('Failed to detach policy: ' + error.message);
    }
}
