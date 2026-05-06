import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/db";
import Team from "@/models/Team";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: RouteContext) {
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid team id" }, { status: 400 });
    }

    await dbConnect();
    const team = await Team.findById(id);

    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    const formattedTeam = {
      id: team._id.toString(),
      teamName: team.teamName,
      theme: team.theme,
      projectIdea: team.projectIdea || "",
      techStack: team.techStack || "",
      status: team.status,
      createdAt: team.createdAt,
      members: team.members.map((member: any, index: number) => ({
        id: member._id?.toString(),
        name: member.name,
        email: member.email,
        college: member.college,
        phone: member.phone || "",
        github: member.github || "",
        linkedin: member.linkedin || "",
        role: index === 0 ? "TEAM LEADER" : "MEMBER"
      }))
    };

    return NextResponse.json({ team: formattedTeam }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
