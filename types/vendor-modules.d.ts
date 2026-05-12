declare module "jspdf" {
  export class jsPDF {
    constructor(...args: unknown[]);
    setFontSize(size: number): void;
    text(text: string | string[], x: number, y: number): void;
    addPage(): void;
    save(filename: string): void;
    splitTextToSize(text: string, maxWidth: number): string[];
  }
}

declare module "exceljs" {
  const ExcelJS: {
    Workbook: new () => {
      addWorksheet(name: string): {
        addRow(values: unknown[]): void;
      };
      xlsx: { writeBuffer(): Promise<ArrayBuffer> };
    };
  };
  export default ExcelJS;
}

declare module "lucide-react" {
  import type * as React from "react";
  type Icon = React.FC<{ className?: string }>;
  export const LayoutDashboard: Icon;
  export const Package: Icon;
  export const FolderTree: Icon;
  export const Truck: Icon;
  export const ShoppingCart: Icon;
  export const Receipt: Icon;
  export const Warehouse: Icon;
  export const FileBarChart: Icon;
  export const Settings: Icon;
  export const LogOut: Icon;
  export const Menu: Icon;
}
