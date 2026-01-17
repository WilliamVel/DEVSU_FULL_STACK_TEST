import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface MenuItem {
  label: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent {
  menuItems: MenuItem[] = [
    { label: 'Clientes', route: '/clients' },
    { label: 'Cuentas', route: '/accounts' },
    { label: 'Movimientos', route: '/movements' },
    { label: 'Reportes', route: '/reports' }
  ];
}
