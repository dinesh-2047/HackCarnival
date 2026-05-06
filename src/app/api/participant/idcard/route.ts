import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Team from "@/models/Team";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const { email } = await req.json();
    const normalizedEmail = email?.toLowerCase().trim();
    
    if (!normalizedEmail) return NextResponse.json({ error: "Email is required" }, { status: 400 });

    const team = await Team.findOne({ "members.email": normalizedEmail });

    if (!team) {
      return NextResponse.json({ error: "Email not found. Are you registered?" }, { status: 404 });
    }

    if (team.status === 'rejected') {
      return NextResponse.json({ error: "We are sorry, but your team was not selected this time." }, { status: 403 });
    }

    if (team.status === 'pending') {
      return NextResponse.json({ error: "Your team application is still under review! Please wait for the confirmation email." }, { status: 403 });
    }

    // if accepted, return the specific member's data along with the team name
    const member = team.members.find((m: any) => m.email.toLowerCase().trim() === normalizedEmail);

    if (!member) {
      return NextResponse.json({ error: "Participant not found in team" }, { status: 404 });
    }
    
    return NextResponse.json({ 
      teamId: team._id.toString(),
      teamName: team.teamName,
      theme: team.theme,
      member: {
        id: member._id.toString(),
        name: member.name,
        email: member.email,
        college: member.college,
        github: member.github,
        role: team.members[0].email.toLowerCase().trim() === member.email.toLowerCase().trim() ? "TEAM LEADER" : "MEMBER"
      }
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
