import { authenticate } from "../shopify.server";
import { getMongoDb } from "./mongo.server";

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function saveAnnouncement(request) {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const text = formData.get("text");

  if (!text || typeof text !== "string") {
    return jsonResponse({ error: "Announcement text is required." }, 400);
  }

  const shopResponse = await admin.graphql(`
    {
      shop {
        id
      }
    }
  `);
  const shopPayload = await shopResponse.json();
  const shopId = shopPayload?.data?.shop?.id;

  if (!shopId) {
    return jsonResponse({ error: "Unable to resolve shop owner ID." }, 500);
  }

  const db = await getMongoDb();
  const col = db.collection("announcements");
  const now = new Date();
  const existing = await col.findOne({ key: "announcement_banner" });

  if (existing) {
    // push previous value into history and keep only the last 20 entries
    await col.updateOne(
      { key: "announcement_banner" },
      {
        $set: { text, updatedAt: now },
        $push: {
          history: {
            $each: [
              {
                text: existing.text,
                updatedAt: existing.updatedAt || now,
              },
            ],
            $slice: -20,
          },
        },
      }
    );
  } else {
    await col.insertOne({
      key: "announcement_banner",
      text,
      updatedAt: now,
      history: [],
    });
  }

  const mutation = `#graphql
    mutation metafieldsSet($metafields: [MetafieldsSetInput!]!) {
      metafieldsSet(metafields: $metafields) {
        metafields {
          id
          namespace
          key
          value
          updatedAt
        }
        userErrors {
          field
          message
          code
        }
      }
    }
  `;

  const variables = {
    metafields: [
      {
        namespace: "announcement",
        key: "banner_text",
        ownerId: shopId,
        type: "single_line_text_field",
        value: text,
      },
    ],
  };

  const response = await admin.graphql(mutation, { variables });
  const payload = await response.json();

  if (payload.errors?.length || payload.data?.metafieldsSet?.userErrors.length) {
    const error =
      payload.errors?.[0]?.message ||
      payload.data.metafieldsSet.userErrors[0]?.message ||
      "Failed to save announcement";
    return jsonResponse({ error }, 500);
  }

  return jsonResponse({ success: true });
}
