declare module "react" {
  export const Fragment: any;
  export function createElement(type: any, props?: any, ...children: any[]): any;
  export function useState<T>(initial: T): [T, (value: T) => void];
}

declare module "react-dom/client" {
  export function createRoot(container: Element | DocumentFragment): {
    render(node: any): void;
    unmount(): void;
  };
}

declare module "*.json" {
  const value: any;
  export default value;
}
