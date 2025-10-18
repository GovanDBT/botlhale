// lib/generateSubjectId.ts
// Generates a unique subject ID (e.g., sub0001, sub0072, etc.)
import * as Sentry from "@sentry/nextjs";
import { createServerClient } from "@/services/supabase/serviceRole";

export async function generateSubjectId(): Promise<string> {
    try {
        // initialize supabase client
        const supabase = createServerClient();
    
        // Fetch all existing subject IDs
        const { data, error } = await supabase.from("subject").select("id");
    
        // if database error
        if (error) {
            Sentry.captureException(`Failed to fetch Subject ID's: ${error.message}`);
            throw new Error(`Failed to fetch Subject ID's: ${error.message}`);
        }
    
         // Filter only relevant IDs
        const existingNumbers = new Set(
            (data ?? [])
            .map((row) => row.id)
            .filter((id) => typeof id === "string" && id.startsWith("sub"))
            .map((id) => parseInt(id.replace("sub", ""), 10))
            .filter((num) => !isNaN(num))
        );
    
        // Find lowest missing number
        let newNumber = 1;
        while (existingNumbers.has(newNumber)) {
            newNumber++;
        }
    
        // pad the number to 4 digits
        let padded = String(newNumber).padStart(4, "0");

        // result = sub0001
        const ID = `sub${padded}`

        if (!ID || !padded) {
            Sentry.captureMessage("Failed to generate Subject ID", "error");
            throw new Error("Failed to generate Subject ID");
        }

        return ID;
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : "Unexpected error occurred while generating Subject ID!";
        Sentry.captureException(errorMessage);
        throw new Error(errorMessage);
    }
}

