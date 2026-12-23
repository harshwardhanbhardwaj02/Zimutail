import { Component } from '@angular/core';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  template: `
    <div class="bg-white min-h-screen w-full flex justify-center items-center flex-wrap gap-6 md:gap-8 xl:gap-[48px] px-4 md:px-6 lg:px-8 py-8 md:py-12 xl:py-[65px] mt-[100px] md:mt-[120px] box-border animate-fade-in">
      
      <!-- LEFT CARD: Video tutorial preview -->
      <div class="bg-white rounded-[16px] shadow-[0px_8px_10px_rgba(0,0,0,0.1),0px_20px_25px_rgba(0,0,0,0.1)] p-4 sm:p-6 lg:p-8 w-full max-w-[592px] xl:min-h-[440px] flex-shrink-0 flex flex-col gap-4 sm:gap-6 box-border">
        <h3 class="text-center font-sans font-bold text-[20px] leading-[28px] sm:text-[24px] sm:leading-[36px] text-slate-800 m-0">
          Build your fit profile in a few steps
        </h3>
        
        <div class="bg-slate-900 rounded-xl w-full max-w-[528px] aspect-[528/256] relative overflow-hidden cursor-pointer box-border group mx-auto">
          <div class="absolute inset-0 bg-black/30 z-[1]"></div>
          
          <div class="absolute inset-0 flex items-center justify-center z-[2]">
            <button type="button" class="w-12 h-12 sm:w-[64px] sm:h-[64px] bg-white rounded-full shadow-md flex items-center justify-center transition-all duration-200 hover:scale-105 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-500/30 border-0 cursor-pointer">
              <svg class="w-6 h-6 sm:w-[32px] sm:h-[32px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none">
                <path d="M27 24 C27 21, 30 19, 33 21 L70 47 C73 49, 73 51, 70 53 L33 79 C30 81, 27 79, 27 76 Z" fill="#2563EB" />
              </svg>
            </button>
          </div>

          <div class="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-teal-400 to-blue-500 z-[2]"></div>
        </div>
        
        <p class="font-sans font-normal text-[14px] leading-[20px] sm:leading-[24px] text-slate-600 m-0 text-left">
          Create your account, add measurements manually or with the guided AI flow, and manage your fit profiles from one place.
        </p>
      </div>

      <!-- RIGHT CARD: Form content projected here -->
      <div id="authFormCard" class="bg-white rounded-[16px] shadow-[0px_8px_10px_rgba(0,0,0,0.1),0px_20px_25px_rgba(0,0,0,0.1)] p-4 sm:p-6 lg:p-8 w-full max-w-[592px] min-h-0 md:min-h-[500px] scroll-mt-[116px] md:scroll-mt-[136px] flex-shrink-0 flex flex-col justify-center box-border">
        <ng-content></ng-content>
      </div>
    </div>
  `
})
export class AuthLayoutComponent {}
