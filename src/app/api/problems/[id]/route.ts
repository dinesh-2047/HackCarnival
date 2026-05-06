import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/db";
import Problem from "@/models/Problem";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: RouteContext) {
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid problem id" }, { status: 400 });
    }

    const body = await req.json();
    const { title, description, theme, difficulty, isPublic, tags } = body || {};

    await dbConnect();

    const updated = await Problem.findByIdAndUpdate(
      id,
      {
        title,
        description,
        theme,
        difficulty,
        isPublic,
        tags: Array.isArray(tags) ? tags : undefined,
      },
      { returnDocument: "after", runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Problem not found" }, { status: 404 });
    }

    return NextResponse.json({
      message: "Problem updated",
      problem: {
        id: updated._id.toString(),
        title: updated.title,
        description: updated.description,
        theme: updated.theme,
        difficulty: updated.difficulty || "Medium",
        tags: updated.tags || [],
        isPublic: updated.isPublic
      }
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function DELETE(req: Request, { params }: RouteContext) {
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid problem id" }, { status: 400 });
    }

    await dbConnect();

    const deleted = await Problem.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json({ error: "Problem not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Problem deleted" }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
