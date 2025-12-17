import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Landing } from './components/landing/landing';
import { Wizard } from './components/wizard/wizard';

const routes: Routes = [
  { path: '', component: Landing }, // Homepage
  { path: 'wizard', component: Wizard }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
