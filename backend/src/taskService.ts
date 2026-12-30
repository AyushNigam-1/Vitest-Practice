export type Task = {
    id: string;
    userId: string;
    title: string;
    completed: boolean;
};

export async function createTask(userId: string, title: string): Promise<Task> {
    throw new Error("Real DB should not be called in unit tests!");
}

export async function getTaskById(id: string): Promise<Task | null> {
    throw new Error("Real DB should not be called in unit tests!");
}