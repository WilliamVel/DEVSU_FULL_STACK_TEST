import { Component, Input, Output, EventEmitter, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { formatCurrency, formatDate, formatBoolean } from '@shared/utils/formatters';

export interface TableColumn {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'currency' | 'date' | 'boolean' | 'custom';
  width?: string;
}

export interface TableAction {
  label: string;
  icon?: string;
  class?: string;
  action: string;
}

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './table.component.html',
  styleUrl: './table.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TableComponent<T> {
  @Input() columns: TableColumn[] = [];
  @Input() data: T[] = [];
  @Input() actions: TableAction[] = [];
  @Input() loading = false;
  @Input() emptyMessage = 'No hay datos disponibles';
  @Input() customTemplate?: TemplateRef<unknown>;

  @Output() actionClick = new EventEmitter<{ action: string; item: T }>();

  onActionClick(action: string, item: T): void {
    this.actionClick.emit({ action, item });
  }

  getValue(item: T, column: TableColumn): unknown {
    const value = (item as Record<string, unknown>)[column.key];

    switch (column.type) {
      case 'currency':
        return formatCurrency(value as number);
      case 'date':
        return formatDate(value as string | number[]);
      case 'boolean':
        return formatBoolean(value as boolean);
      default:
        return value;
    }
  }
}
