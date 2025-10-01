// app/dashboard/admin/subjects/page.tsx
// page for registering subjects
"use client";
import AppInfoTooltip from "@/app/components/AppInfoTooltip";
import AppSeparator from "@/app/components/AppSeparator";
import SubjectFormSheet from "../../components/SubjectFormSheet";
import { DataTable } from "../../components/DataTable";
import { getColumns } from "./SubjectTableColumns";

const subjectsPage = () => {
  return (
    <div>
      <div className="flex justify-between items-center">
        {/* title + tooltip */}
        <div className="flex gap-2 items-center">
          <h1>Subjects</h1>
          <AppInfoTooltip content="A list of all registered subjects" />
        </div>
        {/* registration button + sheet form */}
        <SubjectFormSheet />
      </div>
      <AppSeparator />
      {/* data table */}
      {/* <DataTable
        search={["name"]}
        columns={getColumns}
        data={schools}
        isLoading={isLoading}
        refresh={`${CACHE_KEY_SCHOOLS}`}
        endpoint={SCHOOL_ENDPOINT}
        error={error && "Failed to fetch subjects"}
      /> */}
    </div>
  );
};

export default subjectsPage;
