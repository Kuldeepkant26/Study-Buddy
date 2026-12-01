import { House, SearchX } from "lucide-react";
import { ButtonLink, Card, EmptyState } from "@/components/ui";
import { Page } from "@/components/layout/Page";

export default function NotFound() {
  return (
    <Page width="narrow">
      <Card>
        <EmptyState
          icon={SearchX}
          title="Page not found"
          description="This page doesn't exist or may have moved."
          action={
            <ButtonLink to="/" variant="outline">
              <House /> Back to dashboard
            </ButtonLink>
          }
        />
      </Card>
    </Page>
  );
}
