import { useEffect, useRef, useState } from "react";
import { api } from "../services/workspaceApi";
import { notify } from "../components/notify";
import { VirtualList, type VirtualListHandle } from "../components/VirtualList";

interface Member {
    id: string;
    name: string;
}

export default function WorkspaceDashboard() {
    const [workspaceName, setWorkspaceName] = useState("");
    const [members, setMembers] = useState<Member[]>([]);
    const [activities] = useState(["Joined workspace", "Created project", "Deployed v1"]);
    const listRef = useRef<VirtualListHandle>(null);

    useEffect(() => {
        Promise.all([api.get("/workspace"), api.get("/members")]).then(
            ([ws, memberList]) => {
                setWorkspaceName(ws.name);
                setMembers(memberList);
            }
        );
    }, []);

    const handleRemoveMember = async (id: string) => {
        setMembers((prev) => prev.filter((m) => m.id !== id));
        await api.delete(`/members/${id}`);
        notify.success("Member removed");
    };

    const handleConnectSlack = async () => {
        const { authUrl } = await api.post("/integrations/slack");
        window.location.href = authUrl;
    };

    return (
        <main>
            <h1>{workspaceName}</h1>

            <button type="button" onClick={handleConnectSlack}>
                Connect Slack
            </button>

            <ul>
                {members.map((member) => (
                    <li key={member.id}>
                        <span>{member.name}</span>
                        <button
                            type="button"
                            onClick={() => handleRemoveMember(member.id)}
                        >
                            Remove {member.name}
                        </button>
                    </li>
                ))}
            </ul>

            <button
                type="button"
                onClick={() => listRef.current?.scrollToIndex(activities.length - 1)}
            >
                Jump to Latest
            </button>

            <VirtualList ref={listRef}>
                {activities.map((item) => (
                    <p key={item}>{item}</p>
                ))}
            </VirtualList>
        </main>
    );
}