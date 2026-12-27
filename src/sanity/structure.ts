import { CaseIcon } from "@sanity/icons/Case";
import { CogIcon } from "@sanity/icons/Cog";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { HelpCircleIcon } from "@sanity/icons/HelpCircle";
import { HomeIcon } from "@sanity/icons/Home";
import { InboxIcon } from "@sanity/icons/Inbox";
import { InfoOutlineIcon } from "@sanity/icons/InfoOutline";
import { PackageIcon } from "@sanity/icons/Package";
import { UserIcon } from "@sanity/icons/User";
import type { StructureResolver } from "sanity/structure";
import { APPLICATION_STATUSES } from "./schemaTypes/jobApplication";
import { INQUIRY_STATUSES } from "./schemaTypes/inquiry";

/** A singleton document, edited directly with no list, no "duplicate", no "create new". */
const singleton = (
  S: Parameters<StructureResolver>[0],
  type: string,
  title: string,
  icon: React.ComponentType,
) =>
  S.listItem()
    .title(title)
    .icon(icon)
    .child(S.document().schemaType(type).documentId(type));

/** Studio sidebar: site content first, then blog, sales inquiries, jobs and applications. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("HH FABTECH")
    .items([
      singleton(S, "siteSettings", "Site settings", CogIcon),
      singleton(S, "homePage", "Home page", HomeIcon),
      singleton(S, "aboutPage", "About page", InfoOutlineIcon),
      S.divider(),
      S.listItem()
        .title("Products")
        .icon(PackageIcon)
        .child(
          S.documentTypeList("product")
            .title("Products")
            .defaultOrdering([{ field: "order", direction: "asc" }]),
        ),
      S.listItem()
        .title("FAQs")
        .icon(HelpCircleIcon)
        .child(
          S.documentTypeList("faq")
            .title("FAQs")
            .defaultOrdering([
              { field: "page", direction: "asc" },
              { field: "order", direction: "asc" },
            ]),
        ),
      S.divider(),
      S.listItem()
        .title("Blog")
        .icon(DocumentTextIcon)
        .child(
          S.list()
            .title("Blog")
            .items([
              S.documentTypeListItem("post").title("Posts"),
              S.documentTypeListItem("category").title("Categories"),
              S.documentTypeListItem("author").title("Authors"),
            ]),
        ),
      S.listItem()
        .title("Sales inquiries")
        .icon(EnvelopeIcon)
        .child(
          S.list()
            .title("Sales inquiries")
            .items([
              ...INQUIRY_STATUSES.map((s) =>
                S.listItem()
                  .title(s.title)
                  .icon(EnvelopeIcon)
                  .child(
                    S.documentList()
                      .title(`${s.title} inquiries`)
                      .schemaType("inquiry")
                      .filter('_type == "inquiry" && status == $status')
                      .params({ status: s.value })
                      .defaultOrdering([
                        { field: "submittedAt", direction: "desc" },
                      ]),
                  ),
              ),
              S.divider(),
              S.documentTypeListItem("inquiry").title("All inquiries"),
            ]),
        ),
      S.divider(),
      S.listItem()
        .title("Job openings")
        .icon(CaseIcon)
        .child(
          S.list()
            .title("Job openings")
            .items([
              S.listItem()
                .title("Open")
                .child(
                  S.documentList()
                    .title("Open jobs")
                    .schemaType("jobPosting")
                    .filter('_type == "jobPosting" && status == "open"')
                    .defaultOrdering([
                      { field: "datePosted", direction: "desc" },
                    ]),
                ),
              S.listItem()
                .title("Closed")
                .child(
                  S.documentList()
                    .title("Closed jobs")
                    .schemaType("jobPosting")
                    .filter('_type == "jobPosting" && status != "open"'),
                ),
              S.divider(),
              S.documentTypeListItem("jobPosting").title("All jobs"),
            ]),
        ),
      S.listItem()
        .title("Applications")
        .icon(InboxIcon)
        .child(
          S.list()
            .title("Applications")
            .items([
              ...APPLICATION_STATUSES.map((s) =>
                S.listItem()
                  .title(s.title)
                  .icon(UserIcon)
                  .child(
                    S.documentList()
                      .title(`${s.title} applications`)
                      .schemaType("jobApplication")
                      .filter('_type == "jobApplication" && status == $status')
                      .params({ status: s.value })
                      .defaultOrdering([
                        { field: "submittedAt", direction: "desc" },
                      ]),
                  ),
              ),
              S.divider(),
              S.documentTypeListItem("jobApplication").title(
                "All applications",
              ),
            ]),
        ),
    ]);
