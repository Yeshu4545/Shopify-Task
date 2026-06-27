import { Form, useActionData } from "react-router";
import { useEffect, useRef } from "react";
import { useAppBridge } from "@shopify/app-bridge-react";
import { saveAnnouncement } from "../server/announcement.server";

export async function action({ request }) {
  return saveAnnouncement(request);
}

export default function AnnouncementPage() {
  const actionData = useActionData();
  const shopify = useAppBridge();
  const inputRef = useRef(null);

  useEffect(() => {
    if (actionData?.success) {
      shopify.toast.show("Announcement saved successfully.");
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }, [actionData, shopify]);

  return (
    <s-page heading="Announcement Banner">
      <s-section>
        <Form method="post" replace>
          <div style={{ marginBottom: "1rem" }}>
            <label htmlFor="text" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 600 }}>
              Announcement Text
            </label>
            <input
              id="text"
              name="text"
              placeholder="Enter announcement text"
              ref={inputRef}
              style={{
                width: "100%",
                padding: "0.75rem",
                border: "1px solid #dfe3e8",
                borderRadius: "0.5rem",
                fontSize: "1rem",
              }}
            />
          </div>
          <s-button type="submit" variant="primary" style={{ marginTop: "1rem" }}>
            Save
          </s-button>
        </Form>
        {actionData?.success && (
          <s-banner status="success" title="Announcement saved successfully." />
        )}
        {actionData?.error && (
          <s-banner status="critical" title={actionData.error} />
        )}
      </s-section>
    </s-page>
  );
}
