"use client";

import { Meetings } from "../../../components/team";
import { PageHead } from "../../../components/ui";
import { useLang } from "../../../lib/lang";

export default function Page() {
  const { tx } = useLang();
  return (
    <>
      <PageHead title={tx("الاجتماعات", "Meetings")} />
      <Meetings admin />
    </>
  );
}
