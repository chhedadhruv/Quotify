Pod::Spec.new do |s|
  s.name           = 'QuotifyWidgetSync'
  s.version        = '1.0.0'
  s.summary        = 'Shares the next days of quotes with the Quotify home-screen widget'
  s.description    = 'Writes the quote payload to the shared app group and reloads the WidgetKit timelines.'
  s.license        = 'MIT'
  s.author         = 'Quotify'
  s.homepage       = 'https://quotify.dhruvchheda.com'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.source_files = "**/*.{h,m,swift}"
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }
end
