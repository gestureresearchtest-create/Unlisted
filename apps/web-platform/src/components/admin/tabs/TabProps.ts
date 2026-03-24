import React from "react";

// Shared props interface for all AdminCompanyForm tab components
export interface TabProps {
    form: any;
    update: (field: string, value: any) => void;
    natureFilter: 'standalone' | 'consolidated';
    setNatureFilter: (v: 'standalone' | 'consolidated') => void;
    evNature: 'standalone' | 'consolidated';
    setEvNature: (v: 'standalone' | 'consolidated') => void;
    uploading: string | null;
    handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>, field: string) => Promise<void>;
    handleCategoryUpload: (e: React.ChangeEvent<HTMLInputElement>, categoryId: string) => Promise<void>;
    renderField: (label: string, field: string, opts?: { type?: string; placeholder?: string; textarea?: boolean; rows?: number }) => React.ReactNode;
    renderImageUpload: (label: string, field: string) => React.ReactNode;
}
