import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Team from "@/models/Team";
import Problem from "@/models/Problem";

export async function GET(req: Request) {
  try {
    await dbConnect();
    
    const teams = await Team.find({});
    const problems = await Problem.find({});
    
    let totalMembers = 0;
    teams.forEach(t => {
      totalMembers += t.members.length;
    });

    const pendingTeams = teams.filter(t => t.status === "pending").length;
    const acceptedTeams = teams.filter(t => t.status === "accepted").length;
    const rejectedTeams = teams.filter(t => t.status === "rejected").length;

    return NextResponse.json({
      totalTeams: teams.length,
      pendingTeams,
      acceptedTeams,
      rejectedTeams,
      totalMembers,
      totalProblems: problems.length
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
