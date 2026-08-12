import { NextRequest, NextResponse } from 'next/server';
import { serverState, dispatchAction } from '@/lib/serverState';

export async function GET() {
  // Prune expired typing statuses (older than 6 seconds)
  const now = Date.now();
  Object.keys(serverState.typingUsers).forEach((senderId) => {
    if (now - serverState.typingUsers[senderId].timestamp > 6000) {
      delete serverState.typingUsers[senderId];
    }
  });

  return NextResponse.json({
    success: true,
    state: {
      users: serverState.users,
      castings: serverState.castings,
      applications: serverState.applications,
      portfolioItems: serverState.portfolioItems,
      posts: serverState.posts,
      messages: serverState.messages,
      events: serverState.events,
      connections: serverState.connections,
      blockedUsers: serverState.blockedUsers,
      abuseReports: serverState.abuseReports,
      onlineUsers: serverState.onlineUsers,
      followers: serverState.followers,
      notifications: serverState.notifications,
      typingUsers: Object.keys(serverState.typingUsers).map((senderId) => ({
        senderId,
        receiverId: serverState.typingUsers[senderId].receiverId,
      })),
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    if (!action || !action.type) {
      return NextResponse.json({ success: false, error: 'Invalid action payload' }, { status: 400 });
    }

    const success = dispatchAction(action);

    return NextResponse.json({
      success,
      state: {
        users: serverState.users,
        castings: serverState.castings,
        applications: serverState.applications,
        portfolioItems: serverState.portfolioItems,
        posts: serverState.posts,
        messages: serverState.messages,
        events: serverState.events,
        connections: serverState.connections,
        blockedUsers: serverState.blockedUsers,
        abuseReports: serverState.abuseReports,
        onlineUsers: serverState.onlineUsers,
        followers: serverState.followers,
        notifications: serverState.notifications,
        typingUsers: Object.keys(serverState.typingUsers).map((senderId) => ({
          senderId,
          receiverId: serverState.typingUsers[senderId].receiverId,
        })),
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
