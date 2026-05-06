import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Problem from "@/models/Problem";

export async function GET(req: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const publicParam = searchParams.get("public");

    const query: any = {};
    if (publicParam !== "false") {
      query.isPublic = true;
    }

    const problems = await Problem.find(query).sort({ createdAt: -1 });

    const formatted = problems.map(p => ({
        id: p._id.toString(),
        title: p.title,
        description: p.description,
        theme: p.theme,
        difficulty: p.difficulty || "Medium",
        tags: p.tags || [],
        isPublic: p.isPublic
    }));

    return NextResponse.json({ problems: formatted });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();

    const { title, description, theme, difficulty, isPublic, tags } = body || {};

    if (!title || !description || !theme) {
      return NextResponse.json({ error: "Title, description and theme are required" }, { status: 400 });
    }

    const created = await Problem.create({
      title,
      description,
      theme,
      difficulty: difficulty || "Medium",
      isPublic: typeof isPublic === "boolean" ? isPublic : true,
      tags: Array.isArray(tags) ? tags : []
    });

    return NextResponse.json({
      message: "Problem created",
      problem: {
        id: created._id.toString(),
        title: created.title,
        description: created.description,
        theme: created.theme,
        difficulty: created.difficulty,
        tags: created.tags || [],
        isPublic: created.isPublic
      }
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
