const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");

// Load from environment variables (set these in Railway dashboard)
const COMETCHAT_APP_ID = process.env.COMETCHAT_APP_ID || "2733009a2a627971";
const COMETCHAT_REGION = process.env.COMETCHAT_REGION || "us";
const COMETCHAT_API_KEY = process.env.COMETCHAT_API_KEY || "c03dc40acaec5b1e70b99a46d18dded3798b28fd";

const app = express();
const PORT = process.env.PORT || 3000;

// ✅ Parse incoming JSON payloads
app.use(bodyParser.json());

// /**
//  * Tag a specific conversation for a user with `has_unread_mentions`
//  * @param {string} mentionedUid  - user who was mentioned
//  * @param {string} conversationWithId - user or group id (could be group_123 or user123)
//  * @param {string} conversationId - conversation ID
//  */
// async function tagUserConversationWithMention(mentionedUid, conversationWithId, conversationId) {
//     const isGroupConversation = conversationWithId.startsWith('group_');
//     let url;
//     if (isGroupConversation) {
//         url = `https://${COMETCHAT_APP_ID}.api-${COMETCHAT_REGION}.cometchat.io/v3/users/${mentionedUid}/groups/${conversationWithId}/conversation`;
//     } else {
//         url = `https://${COMETCHAT_APP_ID}.api-${COMETCHAT_REGION}.cometchat.io/v3/users/${mentionedUid}/users/${conversationWithId}/conversation`;
//     }
//     const body = { tags: [`mentioned_${mentionedUid}_${conversationId}`] };
//     const headers = { "Content-Type": "application/json", apikey: COMETCHAT_API_KEY, onBehalfOf: mentionedUid };
//     try {
//         await axios.put(url, body, { headers });
//         console.log(`✅ Conversation tagged for ${mentionedUid}`);
//     } catch (error) {
//         console.error(`❌ Failed to tag ${mentionedUid}`, error.response?.data);
//     }
// }

// async function clearMentionTagForUser(userUid, conversationWithId, conversationId) {
//     const isGroupConversation = conversationWithId.startsWith('group_');
//     let url;
//     if (isGroupConversation) {
//         url = `https://${COMETCHAT_APP_ID}.api-${COMETCHAT_REGION}.cometchat.io/v3/users/${userUid}/groups/${conversationWithId}/conversation`;
//     } else {
//         url = `https://${COMETCHAT_APP_ID}.api-${COMETCHAT_REGION}.cometchat.io/v3/users/${userUid}/users/${conversationWithId}/conversation`;
//     }
//     const body = { tags: [] };
//     const headers = { "Content-Type": "application/json", apikey: COMETCHAT_API_KEY, onBehalfOf: userUid };
//     try {
//         await axios.put(url, body, { headers });
//         console.log(`🧹 Cleared mention tags for ${userUid}`);
//     } catch (error) {
//         console.error(`❌ Failed to clear tags for ${userUid}`, error.response?.data);
//     }
// }

// async function fetchMessageById(messageId) {
//     const url = `https://${COMETCHAT_APP_ID}.api-${COMETCHAT_REGION}.cometchat.io/v3/messages/${messageId}`;
//     try {
//         const res = await axios.get(url, { headers: { apiKey: COMETCHAT_API_KEY } });
//         return res.data.data;
//     } catch (err) {
//         console.error("❌ Failed to fetch message", err.response?.data);
//         return null;
//     }
// }

// ✅ CometChat Webhook Endpoint — meeting_started & meeting_ended only
app.post("/webhook/cometchat", async (req, res) => {
    console.log("🔔 Incoming Webhook Request...");
    console.log("🔍 Full Webhook Payload:", JSON.stringify(req.body, null, 2));

    const trigger = req.body.trigger || "unknown";
    const data = req.body.data || {};
    const webhookId = req.body.webhook || "N/A";

    console.log(`📩 Received Webhook: ${trigger}`);
    console.log(`🆔 Webhook ID: ${webhookId}`);

    if (trigger === "meeting_started") {
        const sessionId = data.sessionId;
        const createdAt = data.created_at;
        const idempotencyKey = `${webhookId}+${trigger}+${sessionId}+${createdAt}`;

        console.log("📞 Meeting Started:");
        console.log(`  Session ID: ${sessionId}`);
        console.log(`  Created At: ${createdAt}`);
        console.log(`  Idempotency Key: ${idempotencyKey}`);

        // 👉 Add your meeting started logic here:
        // - Save meeting start to DB
        // - Notify participants
        // - Start recording

    } else if (trigger === "meeting_ended") {
        const sessionId = data.sessionId;
        const destroyedAt = data.destroyed_at;
        const createdAt = data.created_at;
        const allOccupants = data.all_occupants || [];
        const idempotencyKey = `${webhookId}+${trigger}+${sessionId}+${destroyedAt}`;

        console.log("📴 Meeting Ended:");
        console.log(`  Session ID: ${sessionId}`);
        console.log(`  Created At: ${createdAt}`);
        console.log(`  Destroyed At: ${destroyedAt}`);
        console.log(`  Total Participants: ${allOccupants.length}`);
        console.log(`  Idempotency Key: ${idempotencyKey}`);

      

    }
    // else if (trigger === "recording_generated") {
    //     const recordingUrl = data?.recordingUrl || data?.recording_url;
    //     const callId = data?.callId || data?.sessionId;
    //     console.log("🎥 Recording Event Details:");
    //     console.log(`Call ID: ${callId}`);
    //     console.log(`Recording URL: ${recordingUrl}`);
    // }
    // else if (trigger === "user_mentioned") {
    //     const message = data?.message;
    //     const mentions = message?.data?.mentions || {};
    //     const mentionedUIDs = Object.keys(mentions);
    //     console.log("💬 user_mentioned webhook");
    //     console.log("👥 Mentioned UIDs:", mentionedUIDs);
    // }
    // else if (trigger === "message_read_receipt") {
    //     console.log("📖 message_read_receipt webhook fired");
    // }
    else {
        console.log("ℹ️ Event not handled specifically:", trigger);
    }

    res.status(200).send("Webhook received successfully ✅");
});

// ✅ Root endpoint for quick testing
app.get("/", (req, res) => {
    res.send("✅ CometChat Webhook Listener is running!");
});

// ✅ Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
