# Craftique 300 DPI Layered PSD Builder

Google Drive માંથી ઓર્ડર ફોલ્ડર (`CRQ-...`) ડાઉનલોડ કર્યા પછી એક ક્લિકમાં **Full 300 DPI Layered `.psd`** બનાવવા માટે:

1. `Build-Frame-PSD.command` પર Double-Click કરો. (પહેલી વાર `npm install` આપોઆપ થશે.)
2. ડાઉનલોડ કરેલું ઓર્ડર ફોલ્ડર Terminal માં Drag & Drop કરીને **Enter** દબાવો.
3. દરેક આઇટમ માટે `..._300DPI.psd` ફાઇલ એ જ ફોલ્ડરમાં તૈયાર થઈ જશે, જેમાં:
   - `Background` લેયર
   - દરેક ફોટા માટે અલગ masked/clipped લેયર (ગ્રાહકે સેટ કરેલા pan/zoom/rotation મુજબ)
   - `Editable_Text` લેયર (Event, Name, Quote, Date / Baby Stats)
   - `Reference_Preview` લેયર (eye icon થી સરખામણી કરવા માટે)
