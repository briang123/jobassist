// TypeScript declarations for jsonview library

declare module 'jsonview' {
  interface JsonViewOptions {
    value?: any;
    key?: string | null;
    parent?: any;
    isExpanded?: boolean;
    type?: string | null;
    children?: any[];
    el?: HTMLElement | null;
    depth?: number;
    dispose?: (() => void) | null;
  }

  interface JsonViewNode {
    key: string | null;
    parent: any;
    value: any;
    isExpanded: boolean;
    type: string | null;
    children: any[];
    el: HTMLElement | null;
    depth: number;
    dispose: (() => void) | null;
  }

  interface JsonViewAPI {
    toggleNode: (node: JsonViewNode) => void;
    render: (node: JsonViewNode, container: HTMLElement) => void;
    create: (data: any) => JsonViewNode;
    renderJSON: (data: any, container: HTMLElement) => JsonViewNode;
    expand: (node: JsonViewNode) => void;
    collapse: (node: JsonViewNode) => void;
    traverse: (node: JsonViewNode, callback: (node: JsonViewNode) => void) => void;
    destroy: (node: JsonViewNode) => void;
  }

  const jsonview: JsonViewAPI;
  export = jsonview;
}
