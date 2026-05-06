import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Team from '@/models/Team';

export async function GET(req: Request) {
  try {
    await dbConnect();
    const teams = await Team.find({}).sort({ createdAt: -1 });

    const formattedTeams = teams.map((t: any) => ({
      id: t._id.toString(),
      teamName: t.teamName,
      theme: t.theme,
      projectIdea: t.projectIdea || '',
      techStack: t.techStack || '',
      members: t.members.map((m: any) => ({
        id: m._id?.toString(),
        name: m.name,
        email: m.email,
        college: m.college,
        phone: m.phone || '',
        github: m.github || '',
        linkedin: m.linkedin || ''
      })),
      status: t.status,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt
    }));

    return NextResponse.json({ teams: formattedTeams });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();

    if (!body?.teamName || !Array.isArray(body?.members) || body.members.length === 0) {
      return NextResponse.json({ error: 'Team name and at least one member are required' }, { status: 400 });
    }

    const team = await Team.create(body);
    return NextResponse.json({ message: 'Team registered successfully', team }, { status: 201 });
  } catch (error: any) {
    if (error.code === 11000) {
      return NextResponse.json({ error: 'Team name already exists' }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
