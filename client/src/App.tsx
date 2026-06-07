import { useEffect } from "react";
import { ChatRoom } from "./components/ChatRoom";
import { Lobby } from "./components/Lobby";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { useChat } from "./hooks/useChat";
import { getStoredUsername } from "./lib/storage";

export default function App() {
  const chat = useChat();

  useEffect(() => {
    const stored = getStoredUsername();
    if (stored) {
      chat.setUsername(stored);
      chat.setView("lobby");
      chat.loadRooms();
    }
  }, []);

  if (chat.view === "welcome") {
    return <WelcomeScreen onEnter={chat.enterLobby} />;
  }

  if (chat.view === "lobby") {
    return (
      <Lobby
        username={chat.username}
        rooms={chat.rooms}
        isLoading={chat.isLoadingRooms}
        isJoining={chat.isJoining}
        error={chat.error}
        onJoin={chat.joinRoom}
        onCreate={chat.createAndJoinRoom}
        onBack={() => {
          chat.setView("welcome");
          chat.setError(null);
        }}
      />
    );
  }

  if (chat.view === "chat" && chat.activeRoom) {
    return (
      <div className="h-full">
        <ChatRoom
          room={chat.activeRoom}
          username={chat.username}
          messages={chat.messages}
          onlineUsers={chat.onlineUsers}
          typingUsers={chat.typingUsers}
          isConnected={chat.isConnected}
          isLoadingMessages={chat.isLoadingMessages}
          isJoining={chat.isJoining}
          error={chat.error}
          sidebarOpen={chat.sidebarOpen}
          onLeave={chat.leaveRoom}
          onSend={chat.sendMessage}
          onTypingStart={chat.emitTypingStart}
          onTypingStop={chat.emitTypingStop}
          onToggleSidebar={() => chat.setSidebarOpen(!chat.sidebarOpen)}
        />
      </div>
    );
  }

  return null;
}
