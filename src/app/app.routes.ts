import { Routes } from '@angular/router';
import { FacultyList } from './pages/faculty-list/faculty-list';
import { FacultyDetail } from './pages/faculty-detail/faculty-detail';
import { Other } from './pages/other/other';

export const routes: Routes = [
  { path: '', redirectTo: 'faculty-list', pathMatch: 'full' },
  { path: 'faculty-list', component: FacultyList },
  { path: 'faculty/:id', component: FacultyDetail},
  { path: 'other', component: Other, title: "Events & News" },  // <-- Page title
];
