import { forwardRef, useImperativeHandle } from "react";

export interface VirtualListHandle {
    scrollToIndex: (index: number) => void;
}

interface VirtualListProps {
    children: React.ReactNode;
}

export const VirtualList = forwardRef<VirtualListHandle, VirtualListProps>(
    ({ children }, ref) => {
        useImperativeHandle(ref, () => ({
            scrollToIndex: () => { },
        }));

        return <div>{children}</div>;
    }
);