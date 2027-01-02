/** Gerado por `npm run licencas`. Não edite à mão. */

export interface GrupoDeLicenca {
  readonly licenca: string;
  readonly bibliotecas: readonly { readonly nome: string; readonly autoria: string }[];
  /** O texto da licença, no idioma em que ela foi escrita. */
  readonly texto: string;
}

export const LICENCAS: readonly GrupoDeLicenca[] = [
  {
    "licenca": "MIT",
    "bibliotecas": [
      {
        "nome": "@babel/runtime 7.29.7",
        "autoria": "Copyright (c) 2014-present Sebastian McKenzie and other contributors"
      },
      {
        "nome": "@expo/metro-runtime 6.1.2",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "@gluestack-ui/core 5.0.15",
        "autoria": ""
      },
      {
        "nome": "@gluestack-ui/utils 5.0.6",
        "autoria": ""
      },
      {
        "nome": "@radix-ui/react-compose-refs 1.1.2",
        "autoria": ""
      },
      {
        "nome": "@radix-ui/react-slot 1.2.0",
        "autoria": ""
      },
      {
        "nome": "@react-native/assets-registry 0.81.5",
        "autoria": ""
      },
      {
        "nome": "@react-native/js-polyfills 0.81.5",
        "autoria": ""
      },
      {
        "nome": "@react-native/normalize-colors 0.81.5",
        "autoria": ""
      },
      {
        "nome": "@react-native/virtualized-lists 0.81.5",
        "autoria": ""
      },
      {
        "nome": "@react-navigation/bottom-tabs 7.18.16",
        "autoria": "Copyright (c) 2017 React Navigation Contributors"
      },
      {
        "nome": "@react-navigation/core 7.25.3",
        "autoria": "Copyright (c) 2017 React Navigation Contributors"
      },
      {
        "nome": "@react-navigation/elements 2.9.38",
        "autoria": "Copyright (c) 2017 React Navigation Contributors"
      },
      {
        "nome": "@react-navigation/native 7.3.16",
        "autoria": "Copyright (c) 2017 React Navigation Contributors"
      },
      {
        "nome": "@react-navigation/native-stack 7.18.8",
        "autoria": "Copyright (c) 2017 React Navigation Contributors"
      },
      {
        "nome": "@react-navigation/routers 7.6.6",
        "autoria": "Copyright (c) 2017 React Navigation Contributors"
      },
      {
        "nome": "abort-controller 3.0.0",
        "autoria": "Copyright (c) 2017 Toru Nagashima"
      },
      {
        "nome": "base64-js 1.5.1",
        "autoria": "Copyright (c) 2014 Jameson Little"
      },
      {
        "nome": "buffer 6.0.3",
        "autoria": "Copyright (c) Feross Aboukhadijeh, and other contributors."
      },
      {
        "nome": "clsx 2.1.1",
        "autoria": "Copyright (c) Luke Edwards (lukeed.com)"
      },
      {
        "nome": "color 4.2.3",
        "autoria": "Copyright (c) 2012 Heather Arthur"
      },
      {
        "nome": "color-convert 2.0.1",
        "autoria": "Copyright (c) 2011-2016 Heather Arthur"
      },
      {
        "nome": "color-name 1.1.4",
        "autoria": "Copyright (c) 2015 Dmitry Ivanov"
      },
      {
        "nome": "color-string 1.9.1",
        "autoria": "Copyright (c) 2011 Heather Arthur"
      },
      {
        "nome": "colorjs.io 0.6.0-alpha.1",
        "autoria": "Copyright (c) 2021 Lea Verou, Chris Lilley"
      },
      {
        "nome": "decode-uri-component 0.2.2",
        "autoria": "Copyright (c) 2017, Sam Verschueren (github.com/SamVerschueren)"
      },
      {
        "nome": "escape-string-regexp 4.0.0",
        "autoria": "Copyright (c) Sindre Sorhus (https://sindresorhus.com)"
      },
      {
        "nome": "event-target-shim 5.0.1",
        "autoria": "Copyright (c) 2015 Toru Nagashima"
      },
      {
        "nome": "expo 54.0.38",
        "autoria": "Expo"
      },
      {
        "nome": "expo-asset 12.0.14",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-audio 1.1.1",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-clipboard 8.0.8",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-constants 18.0.14",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-crypto 15.0.9",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-file-system 19.0.24",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-haptics 15.0.8",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-image 3.0.11",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-image-manipulator 14.0.8",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-image-picker 17.0.11",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-linking 8.0.12",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-modules-core 3.0.30",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-print 15.0.8",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-router 6.0.24",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-secure-store 15.0.8",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-sharing 14.0.8",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-speech 14.0.8",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-splash-screen 31.0.13",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-sqlite 16.0.10",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "expo-status-bar 3.0.9",
        "autoria": "650 Industries, Inc."
      },
      {
        "nome": "fast-deep-equal 3.1.3",
        "autoria": "Copyright (c) 2017 Evgeny Poberezkin"
      },
      {
        "nome": "filter-obj 1.1.0",
        "autoria": "Copyright (c) Sindre Sorhus (sindresorhus.com)"
      },
      {
        "nome": "react-is 16.13.1",
        "autoria": "Copyright (c) Facebook, Inc. and its affiliates."
      },
      {
        "nome": "invariant 2.2.4",
        "autoria": "Copyright (c) 2013-present, Facebook, Inc."
      },
      {
        "nome": "is-arrayish 0.3.4",
        "autoria": "Copyright (c) 2015 JD Ballard"
      },
      {
        "nome": "memoize-one 5.2.1",
        "autoria": "Copyright (c) 2019 Alexander Reardon"
      },
      {
        "nome": "nanoid 3.3.20",
        "autoria": "Copyright 2017 Andrey Sitnik"
      },
      {
        "nome": "nativewind 5.0.0-preview.4",
        "autoria": "Copyright (c) 2023 Mark Lawlor"
      },
      {
        "nome": "nullthrows 1.1.1",
        "autoria": "Copyright (c) 2016 Andres Suarez"
      },
      {
        "nome": "promise 8.3.0",
        "autoria": "Copyright (c) 2014 Forbes Lindesay"
      },
      {
        "nome": "punycode 2.3.1",
        "autoria": "Copyright Mathias Bynens <https://mathiasbynens.be/>"
      },
      {
        "nome": "query-string 7.1.3",
        "autoria": "Copyright (c) Sindre Sorhus (http://sindresorhus.com)"
      },
      {
        "nome": "react 19.1.0",
        "autoria": "Copyright (c) Meta Platforms, Inc. and affiliates."
      },
      {
        "nome": "react-dom 19.1.0",
        "autoria": "Copyright (c) Meta Platforms, Inc. and affiliates."
      },
      {
        "nome": "react-freeze 1.0.4",
        "autoria": "Copyright (c) 2021 Software Mansion"
      },
      {
        "nome": "react-is 19.3.1",
        "autoria": "Copyright (c) Meta Platforms, Inc. and affiliates."
      },
      {
        "nome": "react-native 0.81.5",
        "autoria": "Copyright (c) Meta Platforms, Inc. and affiliates."
      },
      {
        "nome": "react-native-css 3.0.7",
        "autoria": "Copyright (c) 2025 Mark Lawlor"
      },
      {
        "nome": "react-native-gesture-handler 2.28.0",
        "autoria": "Copyright (c) 2016 Software Mansion <swmansion.com>"
      },
      {
        "nome": "react-native-is-edge-to-edge 1.3.1",
        "autoria": "Copyright (c) 2024 Mathieu Acthernoene"
      },
      {
        "nome": "react-native-reanimated 4.1.7",
        "autoria": "Copyright (c) 2016 Software Mansion <swmansion.com>"
      },
      {
        "nome": "react-native-safe-area-context 5.6.2",
        "autoria": "Copyright (c) 2019 Th3rd Wave"
      },
      {
        "nome": "react-native-screens 4.16.0",
        "autoria": "Copyright (c) 2018 Software Mansion <swmansion.com>"
      },
      {
        "nome": "react-native-svg 15.12.1",
        "autoria": "Copyright (c) [2015-2016] [Horcrux]"
      },
      {
        "nome": "react-native-worklets 0.5.1",
        "autoria": "Copyright (c) 2024 nobody"
      },
      {
        "nome": "regenerator-runtime 0.13.11",
        "autoria": "Copyright (c) 2014-present, Facebook, Inc."
      },
      {
        "nome": "scheduler 0.26.0",
        "autoria": "Copyright (c) Meta Platforms, Inc. and affiliates."
      },
      {
        "nome": "simple-swizzle 0.2.4",
        "autoria": "Copyright (c) 2015 Josh Junon"
      },
      {
        "nome": "split-on-first 1.1.0",
        "autoria": "Copyright (c) Sindre Sorhus (sindresorhus.com)"
      },
      {
        "nome": "stacktrace-parser 0.1.11",
        "autoria": "Copyright (c) 2014-2019 Georg Tavonius"
      },
      {
        "nome": "strict-uri-encode 2.0.0",
        "autoria": "Copyright (c) Kevin Martensson (github.com/kevva)"
      },
      {
        "nome": "tailwind-merge 1.14.0",
        "autoria": "Copyright (c) 2021 Dany Castillo"
      },
      {
        "nome": "tailwind-variants 0.1.20",
        "autoria": "Copyright (c) 2020 Tailwid Variants"
      },
      {
        "nome": "tailwindcss 4.3.3",
        "autoria": "Copyright (c) Tailwind Labs, Inc."
      },
      {
        "nome": "use-latest-callback 0.2.6",
        "autoria": "Copyright (c) 2023 Satyajit Sahoo"
      },
      {
        "nome": "use-sync-external-store 1.6.0",
        "autoria": "Copyright (c) Meta Platforms, Inc. and affiliates."
      },
      {
        "nome": "warn-once 0.1.1",
        "autoria": "Copyright (c) 2022 Satyajit Sahoo"
      },
      {
        "nome": "whatwg-fetch 3.6.20",
        "autoria": "Copyright (c) 2014-2023 GitHub, Inc."
      },
      {
        "nome": "whatwg-url-without-unicode 8.0.0-3",
        "autoria": "Copyright (c) 2015–2016 Sebastian Mayr"
      },
      {
        "nome": "buffer 5.7.1",
        "autoria": "Copyright (c) Feross Aboukhadijeh, and other contributors."
      },
      {
        "nome": "zustand 5.0.14",
        "autoria": "Copyright (c) 2019 Paul Henschel"
      }
    ],
    "texto": "Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE."
  },
  {
    "licenca": "ISC",
    "bibliotecas": [
      {
        "nome": "@ungap/structured-clone 1.3.3",
        "autoria": "Copyright (c) 2021, Andrea Giammarchi, @WebReflection"
      },
      {
        "nome": "semver 7.8.6",
        "autoria": "Copyright (c) Isaac Z. Schlueter and Contributors"
      }
    ],
    "texto": "Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE."
  },
  {
    "licenca": "BSD-3-Clause",
    "bibliotecas": [
      {
        "nome": "hoist-non-react-statics 3.3.2",
        "autoria": "Copyright (c) 2015, Yahoo! Inc. All rights reserved."
      },
      {
        "nome": "ieee754 1.2.1",
        "autoria": "Copyright 2008 Fair Oaks Labs, Inc."
      }
    ],
    "texto": "Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:\n\n1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.\n\n2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.\n\n3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.\n\nTHIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS \"AS IS\" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE."
  },
  {
    "licenca": "BSD-2-Clause",
    "bibliotecas": [
      {
        "nome": "webidl-conversions 5.0.0",
        "autoria": "Copyright (c) 2014, Domenic Denicola"
      }
    ],
    "texto": "Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:\n\n1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.\n\n2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.\n\nTHIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS \"AS IS\" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE."
  },
  {
    "licenca": "Apache-2.0",
    "bibliotecas": [
      {
        "nome": "@react-aria/ssr 3.10.1",
        "autoria": "Copyright 2019 Adobe"
      },
      {
        "nome": "@react-aria/utils 3.34.1",
        "autoria": "Copyright 2019 Adobe"
      },
      {
        "nome": "@react-stately/toggle 3.10.1",
        "autoria": "Copyright 2019 Adobe"
      },
      {
        "nome": "drizzle-orm 0.45.4",
        "autoria": "Drizzle Team"
      },
      {
        "nome": "react-aria 3.51.0",
        "autoria": "Copyright 2019 Adobe"
      },
      {
        "nome": "react-stately 3.49.0",
        "autoria": "Copyright 2019 Adobe"
      }
    ],
    "texto": "Apache License Version 2.0, January 2004 http://www.apache.org/licenses/\n\nTERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION\n\n1. Definitions.\n\n\"License\" shall mean the terms and conditions for use, reproduction, and distribution as defined by Sections 1 through 9 of this document.\n\n\"Licensor\" shall mean the copyright owner or entity authorized by the copyright owner that is granting the License.\n\n\"Legal Entity\" shall mean the union of the acting entity and all other entities that control, are controlled by, or are under common control with that entity. For the purposes of this definition, \"control\" means (i) the power, direct or indirect, to cause the direction or management of such entity, whether by contract or otherwise, or (ii) ownership of fifty percent (50%) or more of the outstanding shares, or (iii) beneficial ownership of such entity.\n\n\"You\" (or \"Your\") shall mean an individual or Legal Entity exercising permissions granted by this License.\n\n\"Source\" form shall mean the preferred form for making modifications, including but not limited to software source code, documentation source, and configuration files.\n\n\"Object\" form shall mean any form resulting from mechanical transformation or translation of a Source form, including but not limited to compiled object code, generated documentation, and conversions to other media types.\n\n\"Work\" shall mean the work of authorship, whether in Source or Object form, made available under the License, as indicated by a copyright notice that is included in or attached to the work (an example is provided in the Appendix below).\n\n\"Derivative Works\" shall mean any work, whether in Source or Object form, that is based on (or derived from) the Work and for which the editorial revisions, annotations, elaborations, or other modifications represent, as a whole, an original work of authorship. For the purposes of this License, Derivative Works shall not include works that remain separable from, or merely link (or bind by name) to the interfaces of, the Work and Derivative Works thereof.\n\n\"Contribution\" shall mean any work of authorship, including the original version of the Work and any modifications or additions to that Work or Derivative Works thereof, that is intentionally submitted to Licensor for inclusion in the Work by the copyright owner or by an individual or Legal Entity authorized to submit on behalf of the copyright owner. For the purposes of this definition, \"submitted\" means any form of electronic, verbal, or written communication sent to the Licensor or its representatives, including but not limited to communication on electronic mailing lists, source code control systems, and issue tracking systems that are managed by, or on behalf of, the Licensor for the purpose of discussing and improving the Work, but excluding communication that is conspicuously marked or otherwise designated in writing by the copyright owner as \"Not a Contribution.\"\n\n\"Contributor\" shall mean Licensor and any individual or Legal Entity on behalf of whom a Contribution has been received by Licensor and subsequently incorporated within the Work.\n\n2. Grant of Copyright License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable copyright license to reproduce, prepare Derivative Works of, publicly display, publicly perform, sublicense, and distribute the Work and such Derivative Works in Source or Object form.\n\n3. Grant of Patent License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable (except as stated in this section) patent license to make, have made, use, offer to sell, sell, import, and otherwise transfer the Work, where such license applies only to those patent claims licensable by such Contributor that are necessarily infringed by their Contribution(s) alone or by combination of their Contribution(s) with the Work to which such Contribution(s) was submitted. If You institute patent litigation against any entity (including a cross-claim or counterclaim in a lawsuit) alleging that the Work or a Contribution incorporated within the Work constitutes direct or contributory patent infringement, then any patent licenses granted to You under this License for that Work shall terminate as of the date such litigation is filed.\n\n4. Redistribution. You may reproduce and distribute copies of the Work or Derivative Works thereof in any medium, with or without modifications, and in Source or Object form, provided that You meet the following conditions:\n\n(a) You must give any other recipients of the Work or Derivative Works a copy of this License; and\n\n(b) You must cause any modified files to carry prominent notices stating that You changed the files; and\n\n(c) You must retain, in the Source form of any Derivative Works that You distribute, all copyright, patent, trademark, and attribution notices from the Source form of the Work, excluding those notices that do not pertain to any part of the Derivative Works; and\n\n(d) If the Work includes a \"NOTICE\" text file as part of its distribution, then any Derivative Works that You distribute must include a readable copy of the attribution notices contained within such NOTICE file, excluding those notices that do not pertain to any part of the Derivative Works, in at least one of the following places: within a NOTICE text file distributed as part of the Derivative Works; within the Source form or documentation, if provided along with the Derivative Works; or, within a display generated by the Derivative Works, if and wherever such third-party notices normally appear. The contents of the NOTICE file are for informational purposes only and do not modify the License. You may add Your own attribution notices within Derivative Works that You distribute, alongside or as an addendum to the NOTICE text from the Work, provided that such additional attribution notices cannot be construed as modifying the License.\n\nYou may add Your own copyright statement to Your modifications and may provide additional or different license terms and conditions for use, reproduction, or distribution of Your modifications, or for any such Derivative Works as a whole, provided Your use, reproduction, and distribution of the Work otherwise complies with the conditions stated in this License.\n\n5. Submission of Contributions. Unless You explicitly state otherwise, any Contribution intentionally submitted for inclusion in the Work by You to the Licensor shall be under the terms and conditions of this License, without any additional terms or conditions. Notwithstanding the above, nothing herein shall supersede or modify the terms of any separate license agreement you may have executed with Licensor regarding such Contributions.\n\n6. Trademarks. This License does not grant permission to use the trade names, trademarks, service marks, or product names of the Licensor, except as required for reasonable and customary use in describing the origin of the Work and reproducing the content of the NOTICE file.\n\n7. Disclaimer of Warranty. Unless required by applicable law or agreed to in writing, Licensor provides the Work (and each Contributor provides its Contributions) on an \"AS IS\" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including, without limitation, any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE. You are solely responsible for determining the appropriateness of using or redistributing the Work and assume any risks associated with Your exercise of permissions under this License.\n\n8. Limitation of Liability. In no event and under no legal theory, whether in tort (including negligence), contract, or otherwise, unless required by applicable law (such as deliberate and grossly negligent acts) or agreed to in writing, shall any Contributor be liable to You for damages, including any direct, indirect, special, incidental, or consequential damages of any character arising as a result of this License or out of the use or inability to use the Work (including but not limited to damages for loss of goodwill, work stoppage, computer failure or malfunction, or any and all other commercial damages or losses), even if such Contributor has been advised of the possibility of such damages.\n\n9. Accepting Warranty or Additional Liability. While redistributing the Work or Derivative Works thereof, You may choose to offer, and charge a fee for, acceptance of support, warranty, indemnity, or other liability obligations and/or rights consistent with this License. However, in accepting such obligations, You may act only on Your own behalf and on Your sole responsibility, not on behalf of any other Contributor, and only if You agree to indemnify, defend, and hold each Contributor harmless for any liability incurred by, or claims asserted against, such Contributor by reason of your accepting any such warranty or additional liability.\n\nEND OF TERMS AND CONDITIONS\n\nAPPENDIX: How to apply the Apache License to your work.\n\nTo apply the Apache License to your work, attach the following boilerplate notice, with the fields enclosed by brackets \"[]\" replaced with your own identifying information. (Don't include the brackets!)  The text should be enclosed in the appropriate comment syntax for the file format. We also recommend that a file or class name and description of purpose be included on the same \"printed page\" as the copyright notice for easier identification within third-party archives.\n\nLicensed under the Apache License, Version 2.0 (the \"License\"); you may not use this file except in compliance with the License. You may obtain a copy of the License at\n\nhttp://www.apache.org/licenses/LICENSE-2.0\n\nUnless required by applicable law or agreed to in writing, software distributed under the License is distributed on an \"AS IS\" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the License."
  },
  {
    "licenca": "SIL Open Font License 1.1",
    "bibliotecas": [
      {
        "nome": "Nunito 3.602",
        "autoria": "Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito)"
      }
    ],
    "texto": "This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is copied below, and is also available with a FAQ at: http://scripts.sil.org/OFL\n\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\n\nPREAMBLE The goals of the Open Font License (OFL) are to stimulate worldwide development of collaborative font projects, to support the font creation efforts of academic and linguistic communities, and to provide a free and open framework in which fonts may be shared and improved in partnership with others.\n\nThe OFL allows the licensed fonts to be used, studied, modified and redistributed freely as long as they are not sold by themselves. The fonts, including any derivative works, can be bundled, embedded, redistributed and/or sold with any software provided that any reserved names are not used by derivative works. The fonts and derivatives, however, cannot be released under any other type of license. The requirement for fonts to remain under this license does not apply to any document created using the fonts or their derivatives.\n\nDEFINITIONS \"Font Software\" refers to the set of files released by the Copyright Holder(s) under this license and clearly marked as such. This may include source files, build scripts and documentation.\n\n\"Reserved Font Name\" refers to any names specified as such after the copyright statement(s).\n\n\"Original Version\" refers to the collection of Font Software components as distributed by the Copyright Holder(s).\n\n\"Modified Version\" refers to any derivative made by adding to, deleting, or substituting -- in part or in whole -- any of the components of the Original Version, by changing formats or by porting the Font Software to a new environment.\n\n\"Author\" refers to any designer, engineer, programmer, technical writer or other person who contributed to the Font Software.\n\nPERMISSION & CONDITIONS Permission is hereby granted, free of charge, to any person obtaining a copy of the Font Software, to use, study, copy, merge, embed, modify, redistribute, and sell modified and unmodified copies of the Font Software, subject to the following conditions:\n\n1) Neither the Font Software nor any of its individual components, in Original or Modified Versions, may be sold by itself.\n\n2) Original or Modified Versions of the Font Software may be bundled, redistributed and/or sold with any software, provided that each copy contains the above copyright notice and this license. These can be included either as stand-alone text files, human-readable headers or in the appropriate machine-readable metadata fields within text or binary files as long as those fields can be easily viewed by the user.\n\n3) No Modified Version of the Font Software may use the Reserved Font Name(s) unless explicit written permission is granted by the corresponding Copyright Holder. This restriction only applies to the primary font name as presented to the users.\n\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font Software shall not be used to promote, endorse or advertise any Modified Version, except to acknowledge the contribution(s) of the Copyright Holder(s) and the Author(s) or with their explicit written permission.\n\n5) The Font Software, modified or unmodified, in part or in whole, must be distributed entirely under this license, and must not be distributed under any other license. The requirement for fonts to remain under this license does not apply to any document created using the Font Software.\n\nTERMINATION This license becomes null and void if any of the above conditions are not met.\n\nDISCLAIMER THE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM OTHER DEALINGS IN THE FONT SOFTWARE."
  }
];
