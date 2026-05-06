import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Team from "@/models/Team";
import mongoose from "mongoose";

type RouteContext = { params: Promise<{ id: string }> };

async function updateTeamStatus(req: Request, { params }: RouteContext) {
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid team id" }, { status: 400 });
    }

    const body = await req.json();
    const { status } = body || {};

    if (!status || !["pending", "accepted", "rejected"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    await dbConnect();

    const team = await Team.findByIdAndUpdate(
      id,
      { status },
      { returnDocument: "after", runValidators: true }
    );
    
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Team status updated successfully", team }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function PATCH(req: Request, context: RouteContext) {
  return updateTeamStatus(req, context);
}

export async function PUT(req: Request, context: RouteContext) {
  return updateTeamStatus(req, context);
}
