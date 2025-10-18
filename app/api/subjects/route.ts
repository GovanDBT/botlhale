// app/api/subjects/route.ts
// subject response api's - POST, GET, PATCH, DELETE
// TODO: reduce frequent calls to the supabase while checking subject
import { NextRequest, NextResponse } from "next/server";
import { getUserRole } from "@/utils/getUserRole";
import { createClient } from "@/services/supabase/server";
import * as Sentry from "@sentry/nextjs";
import { getAccessToken } from "@/utils/getAccessToken";
import getUnexpectedError from "@/utils/getUnexpectedError";
import { subjectSchema } from "@/lib/validationSchema";
import { generateSubjectId } from "@/lib/generateSubjectId";

// POST /subject - creates a new subject
export async function POST(request: NextRequest) {
  try {
    let accessToken;
    let userRole;
    let subjectId;
    const body = await request.json();

    try {
      // get current users access token
      accessToken = await getAccessToken(request);
    } catch (error: unknown) {
      // if lib fails to get token, throw error
      const message = error instanceof Error ? error.message : "Failed to fetch user access token!";
      return NextResponse.json({ success: false, message, }, { status: 401 });
    }

    // TODO: replace with useGetUserRole
    try {
      // Fetch the current user's role
      userRole = await getUserRole(accessToken.toString());
    } catch (error: unknown) {
      // if lib fails to get user role, throw error
      const message = error instanceof Error ? error.message : "Failed to fetch user role!";
      return NextResponse.json({ success: false, message, }, { status: 401 });
    }

    // If user is not superAdmin, throw an error
    if (userRole !== "superAdmin") {
      Sentry.captureMessage("An unauthorized users tried to create school", "warning")
      return NextResponse.json(
        { error: "Unauthorized access!" },
        { status: 403 }
      );
    }

    // validate input body
    const validation = subjectSchema.safeParse(body);

    // If validation fails, show error
    if (!validation.success)
      return NextResponse.json(validation.error.format() || "Invalid input data", { status: 400 });

    // initialize Supabase client with access token
    const supabase = await createClient(accessToken.toString()); 

    // fetch subject name and level
    const { data: subject, error: subjectError } = await supabase
      .from("subject")
      .select("name, level")
      .eq("name", body.name)
      .maybeSingle();

    // if database error
    if (subjectError) {
      Sentry.captureException(`Subject Error: ${subjectError.message}`);
      return NextResponse.json(
        { error: `Subject Error: ${subjectError.message}` || "Failed to fetch subject name & level" },
        { status: 500 }
      );
    }

    // if school name + level already exists, throw error
    if (subject?.name === body.name && subject?.level === body.level) {
      return NextResponse.json(
        { error: `${subject?.name} already exists in ${subject?.level} level! Try a different name or level.` },
        { status: 409 }
      );
    }

    // TODO: Make you reusable
    // grabs the current users data
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    // if database fails
    if (userError) {
      Sentry.captureException(`User Error: ${userError.message}`);
      return NextResponse.json(
        { error: `User Error: ${userError.message}` || "Failed to fetch current user" },
        { status: userError.status }
      );
    }

    try {
      // generates a new subject ID
      subjectId = await generateSubjectId();
    } catch (error: unknown) {
      // if error occurs
      const message = error instanceof Error ? error.message : "Failed to generate Subject ID!";
      return NextResponse.json({ success: false, message, }, { status: 401 });
    }

    // Insert the subject into the database
    const { error } = await supabase
      .from("subject")
      .insert([
        {
          id: subjectId,
          name: body.name,
          level: body.level,
          description: body.description,
          created_by: user?.id,
        },
      ])
      .select();

    // if database error
    if (error) {
      Sentry.captureException(`Insert Subject Error: ${error.message}`);
      return NextResponse.json(
        { error: `Insert Subject Error: ${error.message}` || "Failed to created a new subject" },
        { status: 500 }
      );
    }

    // success response
    return NextResponse.json(
      { message: "Subject successfully created!" },
      { status: 201 }
    );
  } catch (error) {
    // handle unexpected errors
    getUnexpectedError(error);
  }
  
}